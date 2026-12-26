// The set: one board of 1,764 clay cubes. Noise, pictures, the storm and the closing mark are all the same cubes.
import * as THREE from 'three';
import { approach, at, clamp, ease, follow, glRoundedBox, mix, rand, settle, softStudio } from '../../kit';
import { C, D, H, label, press, row, squash, widthOf, type Tex } from '../main/world';
import { FINGERS, fingerAt, G, picture } from './pictures';
import { PASSES, T, type Img } from './timeline';

const N = G * G;
const S = 0.17; // a cell
const BW = G * S;
const BY = 0.62 + BW / 2; // the board's centre height
const NOISE = ['#FF6B4A', '#F5BB42', '#47B78A', '#A78BCE', '#F4A261', '#FFFFFF', '#FFC9BC', '#D9CBEC', '#4A4550'];
const col = (() => { const m = new Map<string, THREE.Color>(); return (h: string) => { let c = m.get(h); if (!c) { c = new THREE.Color(h); m.set(h, c); } return c; }; })();

type Cube = { gx: number; gy: number; r: number; a: number; b: number; n: number; noise: THREE.Color; x01: number; finger: number };
const gauss = (s: number) => Math.sqrt(-2 * Math.log(rand(s) * 0.999 + 0.001)) * Math.cos(2 * Math.PI * rand(s + 0.5));
const cubes: Cube[] = Array.from({ length: N }, (_, i) => {
  const cx = i % G; const cy = Math.floor(i / G);
  const gx = (cx - (G - 1) / 2) * S; const gy = ((G - 1) / 2 - cy) * S;
  return { gx, gy, r: Math.hypot(gx, gy) / (BW * 0.7), a: rand(i + 1), b: rand(i + 3001), n: clamp(gauss(i * 1.37 + 9), -2.2, 2.2), noise: col(NOISE[Math.floor(rand(i * 3.1 + 77) * NOISE.length)]), x01: 1 - cx / (G - 1), finger: fingerAt((cx + 0.5) / G, (cy + 0.5) / G) };
});

/* ---------- noise level of each cube: events in order, each travelling over the board in its own way ---------- */
type Ev = { at: number; to: number; len: number; how: 'all' | 'out' | 'sweep' | 'dust' | 'burst' };
const evs: Ev[] = [
  { at: T.hint, to: 0.68, len: 46, how: 'dust' },
  { at: T.reveal, to: 0, len: 22, how: 'out' },
  { at: T.storm - 4, to: 1, len: 7, how: 'burst' },
  { at: T.flower + 16, to: 0, len: 14, how: 'dust' },
  { at: T.add, to: 0.3, len: 12, how: 'dust' },
  { at: T.add + 26, to: 0.58, len: 12, how: 'dust' },
  { at: T.add + 52, to: 0.85, len: 12, how: 'dust' },
  { at: T.peel - 2, to: 0, len: 24, how: 'all' },
  { at: T.unpeel, to: 1, len: 12, how: 'dust' },
  ...PASSES.slice(0, 6).map(([a, l, to]) => ({ at: a, to, len: l, how: 'sweep' as const })),
  { at: T.swap + 9, to: 1, len: 7, how: 'burst' },
  ...PASSES.slice(6).map(([a, l, to]) => ({ at: a, to, len: l, how: 'sweep' as const })),
  { at: T.handStorm - 4, to: 1, len: 7, how: 'burst' },
  { at: T.hand + 14, to: 0, len: 14, how: 'dust' },
  { at: T.toMark - 4, to: 1, len: 7, how: 'burst' },
  { at: T.lockup + 12, to: 0, len: 14, how: 'dust' },
];
const level = (f: number, c: Cube) => {
  let s = 1;
  for (const e of evs) {
    if (f <= e.at) break;
    const d = e.how === 'out' ? c.r * 20 : e.how === 'burst' ? c.r * 10 : e.how === 'dust' ? c.a * 10 : e.how === 'sweep' ? c.x01 * e.len : 0;
    const p = at(f, e.at + d, e.how === 'sweep' ? 11 : e.len, ease.glide);
    s = mix(p, s, e.to);
  }
  return s;
};
/** Which picture hides under the noise. */
const pics: [number, Img][] = [
  [0, 'cat'], [136, 'blink'], [141, 'cat'], [150, 'blink'], [154, 'cat'], [T.storm + 14, 'flower'], [T.unpeel + 26, 'shades'],
  [T.swap + 26, 'astro'], [T.spin - 8, 'astroBlink'], [T.spin - 3, 'astro'], [T.spin + 50, 'astroBlink'], [T.spin + 55, 'astro'], [T.handStorm + 14, 'hand'],
];
const picAt = (f: number) => { let k: Img = 'cat'; for (const [t, i] of pics) if (f >= t) k = i; return k; };
const storm = (f: number, c: Cube) => {
  const one = (a: number, b: number) => at(f, a + c.b * 9, 17, ease.out) * (1 - at(f, b + c.a * 11, 26, ease.glide));
  return Math.max(one(T.storm, T.flower), one(T.handStorm, T.hand), one(T.toMark, T.lockup));
};

/* ---------- the mark: the same cubes become thick letters ---------- */
const LC = [C.coral, C.yellow, C.mint, C.lavender, C.orange, C.coral, C.mint];
type Dot = { x: number; y: number; z: number; c: THREE.Color; i: number };
const markDots = (): Dot[] => {
  const px = 9; const hh = 12; const cell = 0.128;
  const out: { x: number; y: number; i: number }[] = [];
  const cv = document.createElement('canvas');
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  const font = `700 ${hh * px * 1.42}px Cairo`;
  g.font = font;
  const L = 'AIOLOGY'.split('');
  const ws = L.map((t) => g.measureText(t).width / px + 0.9);
  const total = ws.reduce((a, b) => a + b, 0);
  let x0 = -total / 2;
  L.forEach((t, i) => {
    const cols = Math.ceil(ws[i]) + 1;
    cv.width = cols * px; cv.height = (hh + 2) * px;
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText(t, (ws[i] * px) / 2, (hh + 0.6) * px);
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    for (let y = 0; y < hh + 2; y++) for (let x = 0; x < cols; x++) {
      let n = 0;
      for (let v = 1; v < px; v += 2) for (let u = 1; u < px; u += 2) if (d[((y * px + v) * cv.width + x * px + u) * 4 + 3] > 128) n++;
      if (n >= 8) out.push({ x: (x0 + x + 0.5) * cell, y: (hh + 0.5 - y) * cell, i });
    }
    x0 += ws[i];
  });
  return Array.from({ length: N }, (_, k) => { const o = out[k % out.length]; return { x: o.x, y: o.y + 3.6, z: 0.35 - Math.floor(k / out.length) * cell, c: col(LC[o.i]), i: o.i }; });
};

/* ---------- camera ---------- */
type Cam = { w: number; tx: number; ty: number; tz: number; pitch: number; yaw: number; lift: number };
const camKeys: [number, Cam][] = [
  [-60, { w: 7.2, tx: 0.3, ty: BY, tz: 0, pitch: 3, yaw: 38, lift: 0.17 }],
  [-4, { w: 8.3, tx: 0, ty: BY, tz: 0, pitch: 6, yaw: -20, lift: 0.13 }],
  [T.reveal - 4, { w: 9.0, tx: 0, ty: BY, tz: 0, pitch: 8, yaw: 20, lift: 0.13 }],
  [T.reveal + 52, { w: 8.6, tx: 0, ty: BY, tz: 0, pitch: 6, yaw: -18, lift: 0.13 }],
  [T.storm, { w: 10.4, tx: 0, ty: BY, tz: 0, pitch: 12, yaw: 12, lift: 0.12 }],
  [T.flower + 10, { w: 8.8, tx: 0, ty: BY, tz: 0, pitch: 7, yaw: -15, lift: 0.13 }],
  [T.add, { w: 8.8, tx: 0, ty: BY, tz: 0, pitch: 7, yaw: 16, lift: 0.13 }],
  [T.peel - 6, { w: 11.4, tx: 0, ty: BY - 0.2, tz: 1.7, pitch: 12, yaw: -44, lift: 0.1 }],
  [T.unpeel - 2, { w: 8.8, tx: 0, ty: BY, tz: 0, pitch: 4, yaw: -8, lift: 0.12 }],
  [T.out + 6, { w: 52, tx: 0, ty: BY, tz: 0, pitch: 3, yaw: 14, lift: 0.0 }],
  [T.dive, { w: 9.2, tx: 0, ty: BY, tz: 0, pitch: 6, yaw: 16, lift: 0.13 }],
  [T.prompt - 8, { w: 9.4, tx: 0, ty: BY - 0.7, tz: 1, pitch: 9, yaw: -13, lift: 0.13 }],
  [T.gen - 4, { w: 10.5, tx: 0, ty: BY - 0.7, tz: 0.6, pitch: 9, yaw: 24, lift: 0.165 }],
  [T.done - 1, { w: 9.0, tx: 0, ty: BY - 0.7, tz: 0.8, pitch: 7, yaw: -16, lift: 0.165 }],
  [T.swap - 10, { w: 9.4, tx: 0, ty: BY - 0.8, tz: 1, pitch: 9, yaw: 10, lift: 0.14 }],
  [T.gen2 - 22, { w: 10.8, tx: 0, ty: BY - 0.7, tz: 0.6, pitch: 8, yaw: -24, lift: 0.165 }],
  [T.spin - 14, { w: 8.9, tx: 0, ty: BY - 0.2, tz: 0.4, pitch: 6, yaw: 30, lift: 0.13 }],
  [T.spin + 40, { w: 9.0, tx: 0, ty: BY - 0.1, tz: 0.2, pitch: 10, yaw: -30, lift: 0.13 }],
  [T.handStorm, { w: 10.4, tx: 0, ty: BY, tz: 0, pitch: 11, yaw: 0, lift: 0.12 }],
  [T.hand + 8, { w: 8.8, tx: 0, ty: BY, tz: 0, pitch: 5, yaw: 13, lift: 0.13 }],
  [T.count + 6, { w: 8.5, tx: 0, ty: BY + 0.2, tz: 0, pitch: 4, yaw: -11, lift: 0.12 }],
  [T.toMark - 2, { w: 10.4, tx: 0, ty: BY, tz: 0, pitch: 10, yaw: 14, lift: 0.04 }],
  [T.lockup + 16, { w: 11.2, tx: 0, ty: 4.3, tz: 0, pitch: 5, yaw: -16, lift: 0 }],
  [T.lockup + 70, { w: 10.9, tx: 0, ty: 4.3, tz: 0, pitch: 5, yaw: 14, lift: 0 }],
];
const camAt = (f: number): Cam => {
  // zooms run in log space, so the pull out over the wall of pictures reads as one even move
  const v = (k: keyof Cam) => follow(f, camKeys.map(([t, c]) => [t, k === 'w' ? Math.log(c.w) : c[k]] as const), 15);
  return { w: Math.exp(v('w')), tx: v('tx'), ty: v('ty'), tz: v('tz'), pitch: v('pitch') + 0.6 * Math.sin(f / 43), yaw: v('yaw') + 1.6 * Math.sin(f / 39), lift: v('lift') };
};

/* ---------- build ---------- */
type Block = { w: number; g: THREE.Group; mat: THREE.MeshPhysicalMaterial; face: THREE.Mesh; fm: THREE.MeshBasicMaterial };
export type World = ReturnType<typeof build>;
export const build = (r: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene();
  softStudio(r, scene, { intensity: 0.6, key: 0, toneMapping: 'neutral' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  for (const [x, z] of [[0, 0], [0.7, 0.4]]) {
    const l = new THREE.DirectionalLight(0xffffff, 0.95);
    l.position.set(-5 + x, 13, 10 + z);
    l.target.position.set(0, 3.5, 0);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.radius = 5; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.02;
    const s = l.shadow.camera;
    s.left = -9; s.right = 9; s.top = 9; s.bottom = -9; s.near = 1; s.far = 36;
    scene.add(l, l.target);
  }
  const floorM = new THREE.ShadowMaterial({ color: '#3b2c4d', opacity: 0.2, transparent: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorM);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const clay = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, clearcoat: 0.18, clearcoatRoughness: 0.5 });
  const swarm = (n: number) => {
    const m = new THREE.InstancedMesh(glRoundedBox(1, 1, 1, 0.14, 1), new THREE.MeshStandardMaterial({ roughness: 0.62 }), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.setColorAt(0, col('#ffffff'));
    scene.add(m);
    return m;
  };
  const main = swarm(N);
  const layer = swarm(N);
  const dust = swarm(900);

  // the model: a lavender frame that slides over the board
  const sh = new THREE.Shape();
  const rr = (p: THREE.Path, w: number, h: number, q: number) => { p.moveTo(-w / 2 + q, -h / 2); p.lineTo(w / 2 - q, -h / 2); p.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + q); p.lineTo(w / 2, h / 2 - q); p.quadraticCurveTo(w / 2, h / 2, w / 2 - q, h / 2); p.lineTo(-w / 2 + q, h / 2); p.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - q); p.lineTo(-w / 2, -h / 2 + q); p.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + q, -h / 2); };
  rr(sh, 4.6, BW + 1.7, 0.6);
  const hole = new THREE.Path();
  rr(hole, 3.6, BW + 0.7, 0.35);
  sh.holes.push(hole);
  const gate = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 10 }), clay(C.lavender));
  gate.rotation.y = Math.PI / 2;
  gate.castShadow = gate.receiveShadow = true;
  scene.add(gate);

  const block = (w: number): Block => {
    const g = new THREE.Group();
    const mat = clay('#fff');
    const b = new THREE.Mesh(glRoundedBox(w, H, D, 0.15, 5), mat);
    b.castShadow = b.receiveShadow = true;
    const fm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fm);
    face.position.z = D / 2 + 0.006;
    g.add(b, face);
    scene.add(g);
    return { w, g, mat, face, fm };
  };
  const PW = [widthOf('قطة'), Math.max(widthOf('بنضارة شمس'), widthOf('رائدة فضا'))];
  const blocks = { cat: block(PW[0]), what: block(PW[1]), noise: block(widthOf('التشويش')), pic: block(widthOf('الصورة')), model: block(widthOf('النموذج')) };
  const nums = FINGERS.map((_, i) => { const b = block(1.02); b.g.scale.setScalar(0.001); return { b, i }; });

  // the wall of training pictures: front clean, back noisy
  const imgs: Img[] = ['house', 'fish', 'cup', 'tree', 'cat', 'flower'];
  const cellTex = (k: Img, noisy: boolean) => {
    const q = 7; const c = document.createElement('canvas'); c.width = c.height = G * q;
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    picture(k).forEach((p, i) => { g.fillStyle = noisy && rand(i * 1.7 + k.length) < 0.86 ? NOISE[Math.floor(rand(i * 2.3 + k.length * 31) * NOISE.length)] : p.c; g.fillRect((i % G) * q + 0.5, Math.floor(i / G) * q + 0.5, q - 1, q - 1); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const spots: { x: number; y: number; k: number; r: number }[] = [];
  for (let j = -8; j <= 8; j++) for (let i = -5; i <= 5; i++) if (i || j) spots.push({ x: i * (BW + 1), y: j * (BW + 1), k: Math.floor(rand(i * 13.7 + j * 5.3 + 400) * imgs.length), r: Math.hypot(i, j) });
  const tiles = imgs.map((k, n) => {
    const own = spots.filter((s) => s.k === n);
    const side = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
    const face = (b: boolean) => new THREE.MeshStandardMaterial({ map: cellTex(k, b), roughness: 0.7, color: '#dcdcdc' });
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(BW, BW, 0.7), [side, side, side, side, face(false), face(true)], Math.max(1, own.length));
    m.frustumCulled = false; m.visible = false;
    scene.add(m);
    return { m, own };
  });
  return { scene, camera: new THREE.PerspectiveCamera(24, 9 / 16, 0.5, 400), floorM, main, layer, dust, gate, blocks, PW, nums, tiles, mark: markDots() };
};

/* ---------- draw ---------- */
const o3 = new THREE.Object3D();
const cc = new THREE.Color();
const setLabel = (b: Block, t: Tex) => { if (b.fm.map !== t.tex) { b.fm.map = t.tex; b.fm.needsUpdate = true; } b.face.scale.set(t.w, t.h, 1); };
const pose = (b: Block, p: { x: number; y: number; z: number; s?: number; rx?: number; ry?: number; rz?: number; sq?: number; color: string; text: string; press?: number } | null) => {
  b.g.visible = !!p && (p.s ?? 1) > 0.01;
  if (!p) return;
  const s = p.s ?? 1; const sy = 1 - (p.sq ?? 0) - 0.12 * (p.press ?? 0);
  b.g.scale.set(s * (1 + (1 - sy) * 0.45), s * sy, s * (1 + (1 - sy) * 0.45));
  b.g.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
  b.g.position.set(p.x, p.y + (H / 2) * s * sy, p.z);
  b.mat.color.copy(col(p.color));
  setLabel(b, label(p.text));
};
const fall = (f: number, land: number, from = 10, dur = 13) => { const t = clamp((f - land + dur) / dur); return from * (1 - t * t); };

export const draw = (w: World, state: { f: number }, r: THREE.WebGLRenderer) => {
  const { f } = state;
  const img = picture(picAt(f));
  const isHand = picAt(f) === 'hand';
  const peel = settle(f, T.peel, 11) * (1 - at(f, T.unpeel - 4, 16, ease.glide));
  const layerOn = f > T.peel - 3 && f < T.unpeel + 14;
  const toMark = f > T.toMark + 14;
  const spin = Math.PI * 2 * at(f, T.spin, 64, ease.glide);
  const cs = Math.cos(spin); const sn = Math.sin(spin);
  let nl = 0;
  for (let i = 0; i < N; i++) {
    const c = cubes[i];
    const s = level(f, c);
    const st = storm(f, c);
    const m = toMark ? w.mark[i] : null;
    const p = img[i];
    // noisy cubes jut out, shrink and tumble; clean ones sit flush and carry the picture's relief
    const live = 0.13 * Math.sin(f * 0.11 + c.b * 40) * s;
    let x = m ? m.x : c.gx;
    let y = m ? m.y : BY + c.gy;
    let z = m ? m.z : p.h * (1 - s);
    let ss = m ? 0.121 : S * 0.97;
    // a slow ripple keeps a finished picture alive
    if (!m) z += 0.05 * Math.sin(f * 0.09 - c.r * 7) * (1 - s);
    else z += 0.1 * Math.sin(f * 0.1 - m.x * 1.1) * (1 - st);
    z += (c.n * 0.42 + live) * s;
    ss *= mix(s, 1, 0.72 + 0.5 * c.b);
    let rx = s * (c.a - 0.5) * 1.9; let ry = s * (c.b - 0.5) * 1.9;
    cc.copy(m ? m.c : col(p.c));
    if (isHand && !m && c.finger >= 0) {
      const t0 = T.count + c.finger * 9;
      const up = approach(f, t0, 3) * (1 - at(f, T.toMark - 14, 10, ease.glide));
      z += up * 0.42 + 0.5 * press(f, t0, 12);
      if (c.finger === 5) cc.lerp(col(C.coral), at(f, t0 + 8, 8, ease.linear));
    }
    cc.lerp(c.noise, clamp(s * 1.75 - c.a * 0.75));
    if (spin > 0.001 && spin < 6.283) { const X = x * cs + z * sn; z = -x * sn + z * cs; x = X; ry += spin; }
    if (st > 0.001) {
      const ang = c.a * 6.283 + f * (0.075 + 0.05 * c.b);
      const rad = 1.2 + 3.6 * Math.sqrt(c.b);
      x = mix(st, x, Math.cos(ang) * rad); z = mix(st, z, Math.sin(ang) * rad); y = mix(st, y, 0.6 + 7.6 * rand(i + 77) + 0.5 * Math.sin(ang));
      rx += st * (f * 0.09 + c.a * 6); ry += st * (f * 0.07 + c.b * 6);
    }
    o3.position.set(x, y, z); o3.rotation.set(rx, ry, 0); o3.scale.setScalar(ss); o3.updateMatrix();
    w.main.setMatrixAt(i, o3.matrix); w.main.setColorAt(i, cc);
    // the noise as its own layer, lifted off the picture
    if (layerOn && c.a < 0.62) {
      const g = clamp(at(f, T.peel - 2, 6, ease.linear)) * (1 - at(f, T.unpeel + 2 + c.b * 6, 6, ease.in));
      const zz = c.n * 0.42 + 0.35 + peel * 4.6 + 0.13 * Math.sin(f * 0.11 + c.b * 40);
      o3.position.set(c.gx, BY + c.gy, zz); o3.rotation.set((c.a - 0.5) * 1.9, (c.b - 0.5) * 1.9, 0); o3.scale.setScalar(S * (0.72 + 0.5 * c.b) * Math.max(0.001, g)); o3.updateMatrix();
      w.layer.setMatrixAt(nl, o3.matrix); w.layer.setColorAt(nl, c.noise); nl++;
    }
  }
  w.main.instanceMatrix.needsUpdate = true; w.main.instanceColor!.needsUpdate = true;
  w.layer.count = nl; w.layer.visible = nl > 0;
  if (nl) { w.layer.instanceMatrix.needsUpdate = true; w.layer.instanceColor!.needsUpdate = true; }

  // removed noise falls off the board behind the frame
  let nd = 0;
  PASSES.forEach(([a, len], k) => {
    if (f < a || f > a + len + 34) return;
    for (let j = 0; j < 130; j++) {
      const c = cubes[Math.floor(rand(j * 7.7 + k * 91) * N)];
      const t = f - a - c.x01 * len;
      if (t < 0 || t > 32) continue;
      const vx = (rand(j + k * 11) - 0.5) * 0.13; const vz = 0.1 + 0.13 * rand(j + 500 + k);
      o3.position.set(c.gx + vx * t, Math.max(0.1, BY + c.gy + (0.1 + 0.08 * c.b) * t - 0.0115 * t * t), 0.7 + vz * t);
      o3.rotation.set(t * 0.2 * (c.a - 0.3), t * 0.23 * (c.b - 0.3), 0);
      o3.scale.setScalar(S * 0.95 * (1 - at(t, 19, 13, ease.in)) + 1e-4); o3.updateMatrix();
      w.dust.setMatrixAt(nd, o3.matrix); w.dust.setColorAt(nd, c.noise); nd++;
    }
  });
  w.dust.count = nd; w.dust.visible = nd > 0;
  if (nd) { w.dust.instanceMatrix.needsUpdate = true; w.dust.instanceColor!.needsUpdate = true; }

  // the frame: one smooth path through every pass, entering and leaving on its own side
  const EDGE = BW / 2 + 0.75;
  let gx = 0; let gs = 0;
  for (const [first, last] of [[0, 5], [6, 9]]) {
    const s0 = PASSES[first][0]; const e1 = PASSES[last][0] + PASSES[last][1];
    if (f < s0 - 14 || f > e1 + 18) continue;
    gs = approach(f, s0 - 14, 3.2) * (1 - at(f, e1 + 6, 12, ease.in));
    gx = EDGE;
    for (let k = first; k <= last; k++) {
      const [a, len] = PASSES[k];
      if (f >= a) gx = mix(clamp((f - a) / len), EDGE, -EDGE);
      const nx = PASSES[k + 1];
      // between passes it swings back behind the board
      if (k < last && f > a + len) gx = mix(at(f, a + len, nx[0] - a - len, ease.linear), -EDGE, EDGE);
    }
  }
  w.gate.visible = gs > 0.01;
  w.gate.position.set(gx - 0.17, BY, 0.1);
  w.gate.scale.setScalar(Math.max(0.001, gs));
  pose(w.blocks.model, gs > 0.01 ? { x: gx, y: BY + (BW / 2 + 0.93) * gs, z: 1.2, s: gs * 0.92, color: C.lavender, text: 'النموذج' } : null);

  // prompt
  const px = row(w.PW);
  const gone = 14 * at(f, T.spin - 18, 24, ease.expoIn);
  const pr = (i: number, land: number) => ({ x: px[i] + gone, y: fall(f, land), z: 3.3, sq: squash(f, land, 0.12), rz: (i ? -0.15 : 0.15) * fall(f, land, 1), press: Math.max(...PASSES.map(([a]) => press(f, a - 3 + i * 3, 10))) });
  const on = f > T.prompt - 14 && f < T.spin + 8;
  pose(w.blocks.cat, on ? { ...pr(0, T.prompt), color: C.coral, text: 'قطة' } : null);
  const turn = at(f, T.swap, 24, ease.glide);
  const q = pr(1, T.prompt + 10);
  pose(w.blocks.what, on && f > T.prompt - 4 ? { ...q, y: q.y + 0.8 * press(f, T.swap - 2, 28), rx: turn < 0.5 ? turn * Math.PI : (turn - 1) * Math.PI, color: f > T.swap ? C.yellow : C.coral, text: turn < 0.5 ? 'بنضارة شمس' : 'رائدة فضا' } : null);

  // the two layers' names
  const lb = (land: number) => ({ y: fall(f, land, 11), sq: squash(f, land, 0.12), s: 1 - at(f, T.unpeel - 6, 10, ease.in) });
  const ln = f > T.peel + 8 && f < T.unpeel + 6;
  pose(w.blocks.pic, ln ? { ...lb(T.peel + 24), x: -2.2, z: 1.75, color: C.mint, text: 'الصورة' } : null);
  pose(w.blocks.noise, ln ? { ...lb(T.peel + 34), x: -2.2, z: 6.6, color: C.coral, text: 'التشويش' } : null);

  // finger numbers
  for (const { b, i } of w.nums) {
    const t0 = T.count + i * 9;
    const F = FINGERS[i];
    const s = approach(f, t0, 2.6) * (1 - at(f, T.toMark - 14 + i, 9, ease.in));
    pose(b, f > t0 && s > 0.01 ? { x: (F[0] - 0.5) * BW, y: BY + (0.5 - F[1]) * BW - 0.35 + 0.35 * press(f, t0, 14), z: 1.85, s: s * (i === 5 ? 0.82 + 0.1 * press(f, t0 + 8, 20) : 0.68), color: i === 5 ? C.coral : C.white, text: `${i + 1}` } : null);
  }

  // the wall of pictures
  const wall = f > T.out - 4 && f < T.dive + 60;
  w.floorM.opacity = 0.2 * (1 - at(f, T.out - 10, 12, ease.linear) * (1 - at(f, T.dive + 26, 26, ease.linear)));
  for (const t of w.tiles) {
    t.m.visible = wall;
    if (!wall) continue;
    t.own.forEach((s, n) => {
      const a = approach(f, T.out + 2 + s.r * 2.2, 4) * (1 - at(f, T.dive + 34, 14, ease.in));
      const flip = at(f, T.out + 36 + s.r * 3.4, 20, ease.glide) + at(f, T.dive - 26 + s.r * 2, 20, ease.glide);
      o3.position.set(s.x, BY + s.y, -0.35 + 1.6 * Math.sin(f * 0.07 - s.r * 0.9) * (s.r > 1.5 ? 1 : 0));
      o3.rotation.set(0, Math.PI * (1 + flip), 0);
      o3.scale.setScalar(Math.max(1e-4, a)); o3.updateMatrix();
      t.m.setMatrixAt(n, o3.matrix);
    });
    t.m.instanceMatrix.needsUpdate = true;
  }

  const c = camAt(f);
  const dist = (c.w * (16 / 9)) / (2 * Math.tan((12 * Math.PI) / 180));
  const yw = (c.yaw * Math.PI) / 180; const pi = (c.pitch * Math.PI) / 180;
  const ty = c.ty + c.w * c.lift;
  w.camera.position.set(c.tx + dist * Math.sin(yw) * Math.cos(pi), ty + dist * Math.sin(pi), c.tz + dist * Math.cos(yw) * Math.cos(pi));
  w.camera.lookAt(c.tx, ty, c.tz);
  r.render(w.scene, w.camera);
};
