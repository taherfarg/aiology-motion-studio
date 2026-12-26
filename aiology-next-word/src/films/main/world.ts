// The one 3D set of the film: clay word blocks on a white floor, a lavender base (the model) and four columns
// (the probabilities). Every pose is a pure function of the frame, so any frame renders on its own.
import * as THREE from 'three';
import { approach, at, clamp, ease, follow, glRoundedBox, mix, settle, softStudio } from '../../kit';
import { CITIES, CITY_P, COLD, DRINKS, HOT, STEPS, T } from './timeline';

export const C = { coral: '#FF6B4A', yellow: '#F5BB42', mint: '#47B78A', lavender: '#A78BCE', orange: '#F4A261', ink: '#252525', white: '#FFFFFF' };
export const H = 1.02; // a block's height
export const D = 0.66; // its depth
const GAP = 0.14;
const PX = 200; // texture px a world unit
const FONT = 0.56; // type size on a block, world units

/* ---------- labels: whole words shaped by the browser, never split letters ---------- */
let ctx: CanvasRenderingContext2D | null = null;
const measure = (t: string, size: number) => {
  ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = `700 ${size * PX}px Cairo`;
  return ctx.measureText(t).width / PX;
};
export type Tex = { tex: THREE.CanvasTexture; w: number; h: number };
const texCache = new Map<string, Tex>();
const finish = (c: HTMLCanvasElement) => {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};
export const label = (t: string, size = FONT, color = C.ink): Tex => {
  const k = `${t}|${size}|${color}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const w = measure(t, size) + 0.3;
  const h = size * 2;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * PX);
  c.height = Math.ceil(h * PX);
  const g = c.getContext('2d')!;
  g.font = `700 ${size * PX}px Cairo`;
  g.direction = /[A-Za-z0-9]/.test(t) ? 'ltr' : 'rtl';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  g.fillText(t, c.width / 2, c.height / 2 + size * PX * 0.24);
  const r = { tex: finish(c), w, h };
  texCache.set(k, r);
  return r;
};
const slotTex = (w: number): Tex => {
  const k = `slot${w.toFixed(2)}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = Math.ceil((w + 0.1) * PX);
  c.height = Math.ceil((H + 0.1) * PX);
  const g = c.getContext('2d')!;
  const m = 0.08 * PX;
  g.beginPath();
  g.roundRect(m, m, c.width - 2 * m, c.height - 2 * m, 0.16 * PX);
  g.fillStyle = '#FFF7DF';
  g.fill();
  const per = 2 * (c.width + c.height - 4 * m) - 0.27 * PX;
  const n = Math.round(per / (0.25 * PX));
  g.setLineDash([(per / n) * 0.6, (per / n) * 0.4]);
  g.lineCap = 'round';
  g.lineWidth = 0.055 * PX;
  g.strokeStyle = C.yellow;
  g.stroke();
  g.font = `700 ${0.6 * PX}px Cairo`;
  g.textAlign = 'center';
  g.fillStyle = C.ink;
  g.fillText('؟', c.width / 2, c.height / 2 + 0.19 * PX);
  const r = { tex: finish(c), w: w + 0.1, h: H + 0.1 };
  texCache.set(k, r);
  return r;
};

/* ---------- motion helpers ---------- */
/** A drop onto the floor: gravity to the landing frame, then a small damped squash. */
const drop = (f: number, start: number, land: number, from: number) => {
  const t = clamp((f - start) / (land - start));
  return from * (1 - t * t);
};
export const squash = (f: number, land: number, amt = 0.1) => (f < land ? 0 : amt * Math.exp(-(f - land) / 4.2) * Math.cos((f - land) * 0.72));
/** A press: down and back, used as the model reads a word. */
export const press = (f: number, start: number, dur = 13) => {
  const t = (f - start) / dur;
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 2;
};

type Pose = { x: number; y: number; z: number; rx?: number; ry?: number; rz?: number; s?: number; sy?: number; color: string; to?: string; mixTo?: number; text?: string; press?: number };
type Actor = { id: string; w: number; pose: (f: number) => Pose | null; group: THREE.Group; body: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; face: THREE.Mesh; fmat: THREE.MeshBasicMaterial; blob: (x: number, z: number, sx: number, sz: number, o: number) => void };

export const widthOf = (t: string) => Math.max(1.02, measure(t, FONT) + 0.52);
/** Right-to-left row: centre x of each word. */
export const row = (ws: number[], cx = 0) => {
  const total = ws.reduce((a, b) => a + b, 0) + GAP * (ws.length - 1);
  let x = cx + total / 2;
  return ws.map((w) => {
    const c = x - w / 2;
    x -= w + GAP;
    return c;
  });
};

const COLX = [2.58, 0.86, -0.86, -2.58];
const BASE_Z = -2.3;
const BASE_H = 0.86;
const SZ = 1.7; // the sentence stands here, in front of the model
const UNIT = 0.066; // column height for one percent
const OUT = 13; // how far a finished sentence travels

/** Columns' targets over the film: [frame, percents]. */
const colKeys: [number, readonly number[]][] = [
  [0, [0, 0, 0, 0]],
  [T.cols1, HOT],
  [T.cols2, COLD],
  [T.loop - 8, [0, 0, 0, 0]],
  ...STEPS.flatMap((s, i) => [[s.at + 5, s.p], [(STEPS[i + 1]?.at ?? s.pick + 16) - 3, [0, 0, 0, 0]]] as [number, readonly number[]][]),
  [T.cols3, CITY_P],
  [T.truth + 36, [0, 0, 0, 0]],
];
export const percent = (f: number, i: number) => {
  const hl = f > T.loop - 10 && f < T.written ? 3.6 : 8;
  // each column starts a touch after its neighbour
  return Math.max(0, follow(f - i * (hl < 5 ? 0.6 : 2.4), colKeys.map(([k, p]) => [k, p[i]] as const), hl));
};
/** Height over the base's top: a resting column sits just below it, so it surfaces and sinks without a pop. */
const colH = (f: number, i: number) => { const p = percent(f, i); return -0.04 + 0.12 * clamp((p - 0.8) / 1.2) + p * UNIT; };
const colTop = (f: number, i: number) => baseY(f) + BASE_H + Math.max(0, colH(f, i));
/** The base rises out of the floor, sinks for the ending. */
const baseUp = (f: number) => settle(f, T.modelUp, 11) * (1 - at(f, T.toMark - 14, 22, ease.expoIn));
const baseY = (f: number) => -0.02 - (1 - baseUp(f)) * 0.1;

export type World = ReturnType<typeof build>;

export const build = (r: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene();
  softStudio(r, scene, { intensity: 0.62, key: 0, toneMapping: 'neutral', exposure: 1 });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  // one soft key, split into jittered lights so the shadow has a real penumbra
  const lights: THREE.DirectionalLight[] = [];
  const J = [[0, 0], [0.55, 0.2], [-0.4, 0.45], [0.2, -0.55]];
  for (const [jx, jz] of J) {
    const l = new THREE.DirectionalLight(0xffffff, 1.75 / J.length);
    l.userData = { ox: -3.2 + jx, oy: 11, oz: 7.4 + jz };
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.radius = 9;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.03;
    const s = l.shadow.camera;
    s.left = -8.5; s.right = 8.5; s.top = 9; s.bottom = -7; s.near = 1; s.far = 34;
    scene.add(l, l.target);
    lights.push(l);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#3b2c4d', opacity: 0.2, transparent: true }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // baked contact shadow (occlusion where a thing meets the floor)
  const bc = document.createElement('canvas');
  bc.width = bc.height = 128;
  const bg = bc.getContext('2d')!;
  const im = bg.createImageData(128, 128);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const d = Math.max(0, Math.hypot(Math.max(0, Math.abs(x - 63.5) - 34), Math.max(0, Math.abs(y - 63.5) - 34)) / 29);
      const o = (y * 128 + x) * 4;
      im.data[o] = im.data[o + 1] = im.data[o + 2] = 255;
      im.data[o + 3] = Math.round(255 * Math.max(0, 1 - d) ** 2.4);
    }
  bg.putImageData(im, 0, 0);
  const blobT = new THREE.CanvasTexture(bc);
  const mkBlob = () => {
    const m = new THREE.MeshBasicMaterial({ map: blobT, color: '#3b2c4d', transparent: true, depthWrite: false, opacity: 0, toneMapped: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    p.rotation.x = -Math.PI / 2;
    p.renderOrder = -1;
    scene.add(p);
    return (x: number, z: number, sx: number, sz: number, o: number) => {
      p.position.set(x, 0.004, z);
      p.scale.set(sx, sz, 1);
      m.opacity = o;
      p.visible = o > 0.003;
    };
  };
  const clay = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.5 });
  const plane = (order = 2) => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    p.renderOrder = order;
    return [p, m] as const;
  };
  const setLabel = (p: THREE.Mesh, m: THREE.MeshBasicMaterial, t: Tex) => {
    if (m.map !== t.tex) { m.map = t.tex; m.needsUpdate = true; }
    p.scale.set(t.w, t.h, 1);
  };

  const actors: Actor[] = [];
  const add = (id: string, w: number, pose: Actor['pose']) => {
    const group = new THREE.Group();
    const mat = clay(C.white);
    const body = new THREE.Mesh(glRoundedBox(w, H, D, 0.15, 6), mat);
    body.castShadow = body.receiveShadow = true;
    const [face, fmat] = plane();
    face.position.z = D / 2 + 0.006;
    group.add(body, face);
    scene.add(group);
    actors.push({ id, w, pose, group, body, mat, face, fmat, blob: mkBlob() });
  };

  /* ---------- hook: صباح + الخير ---------- */
  const hookW = [widthOf('صباح'), widthOf('الخير')];
  const hookX = row(hookW);
  const leave = (f: number, at0: number, i: number) => OUT * at(f, at0 + i * 2, 34, ease.expoIn);
  add('sabah', hookW[0], (f) => (f > T.toModel + 40 ? null : { x: hookX[0] + leave(f, T.toModel, 0), y: drop(f, -16, T.hookLand, 3.6), z: SZ, rz: 0.2 * drop(f, -16, T.hookLand, 1), sy: 1 - squash(f, T.hookLand), color: C.coral, text: 'صباح' }));
  add('khair', hookW[1], (f) => (f < T.khairFall || f > T.toModel + 40 ? null : { x: hookX[1] + leave(f, T.toModel, 1), y: drop(f, T.khairFall, T.khairLand, 9), z: SZ, rz: -0.2 * drop(f, T.khairFall, T.khairLand, 1), sy: 1 - squash(f, T.khairLand, 0.13), color: C.mint, text: 'الخير' }));

  /* ---------- the sentence ---------- */
  const inW = [widthOf('الجو'), widthOf('برد'), widthOf('هشرب')];
  const slotW1 = widthOf('عصير');
  const inX = row([...inW, slotW1]);
  const arrive = (f: number, start: number, i: number) => -OUT * (1 - approach(f, start + i * 3, 4.6));
  const reads = [T.read1, T.read2, ...STEPS.map((s) => s.at - 4)];
  // which word is touched when: the whole sentence is read again before every new word
  const readPress = (f: number, i: number) => Math.max(...reads.map((t, k) => press(f, t + i * (k === 0 ? 8 : k === 1 ? 4 : Math.max(1, 3.4 - k * 0.35)), k === 0 ? 16 : 11)));
  ['الجو', 'حر', 'هشرب'].forEach((t, i) =>
    add(`in${i}`, inW[i], (f) => {
      if (f < T.sentenceIn || f > T.toLimit + 40) return null;
      const turn = i === 1 ? at(f, T.flip, 24, ease.glide) : 0;
      const hop = i === 1 ? press(f, T.flip - 2, 28) : 0;
      return {
        x: inX[i] + arrive(f, T.sentenceIn, i) + leave(f, T.toLimit, i),
        y: hop * 0.75, z: SZ,
        rx: turn < 0.5 ? turn * Math.PI : (turn - 1) * Math.PI,
        press: readPress(f, i),
        color: C.coral, to: C.yellow, mixTo: i === 1 ? at(f, T.flip - 8, 10, ease.linear) * (1 - at(f, T.loop - 6, 16, ease.linear)) : 0,
        text: i === 1 && turn >= 0.5 ? 'برد' : t,
      };
    }),
  );

  /* ---------- candidates: a word on a column; the picked one hops into the sentence ---------- */
  type Cand = { id: string; text: string; col: number; show: number; hide: number; hops?: { at: number; dur: number; to: [number, number]; back?: number }; reads?: (f: number) => number; leaveAt?: number; leaveI?: number; extra?: (f: number, p: Pose) => Pose };
  const cand = (c: Cand) => {
    const w = widthOf(c.text);
    const small = Math.min(0.88, 1.62 / w);
    add(c.id, w, (f) => {
      if (f < c.show - 1) return null;
      const gone = c.hops && !c.hops.back ? 0 : at(f, c.hide, 10, ease.in);
      if (gone >= 1) return null;
      const grow = approach(f, c.show, 3.4) * (1 - gone);
      const on = { x: COLX[c.col], y: colTop(f, c.col), z: BASE_Z };
      let p: Pose = { ...on, s: small * Math.max(0.001, grow), color: C.white, to: C.mint, mixTo: 0 };
      const h = c.hops;
      if (h) {
        const go = at(f, h.at, h.dur, ease.glide);
        const back = h.back ? at(f, h.back, 26, ease.glide) : 0;
        const t = go * (1 - back);
        const lin = back > 0 ? 1 - back : go;
        p = {
          ...p,
          x: mix(t, on.x, h.to[0]), y: mix(t, on.y, 0) + Math.sin(Math.PI * lin) * 1.5, z: mix(t, on.z, h.to[1]),
          s: mix(t, small, 1) * Math.max(0.001, grow), rx: Math.sin(Math.PI * lin) * -0.22, rz: Math.sin(Math.PI * lin) * 0.1,
          sy: 1 - (h.back && f > h.back ? 0 : squash(f, h.at + h.dur - 2, 0.09)),
          mixTo: at(f, h.at - 8, 8, ease.linear) * (1 - at(f, h.back ?? 1e6, 14, ease.linear)),
        };
        if (f > h.at + h.dur && c.reads) p.press = c.reads(f);
        if (c.leaveAt) { if (f > c.leaveAt + 44) return null; p.x += leave(f, c.leaveAt, c.leaveI ?? 0); }
      }
      if (c.extra) p = c.extra(f, p);
      return { ...p, text: c.text };
    });
  };
  const row1 = STEPS.slice(0, 3).map((s) => widthOf(s.words[s.win]));
  const row2 = STEPS.slice(3).map((s) => widthOf(s.words[s.win]));
  const spots: [number, number][] = [...row(row1).map((x) => [x, SZ + 1.95] as [number, number]), ...row(row2).map((x) => [x, SZ + 3.9] as [number, number])];
  DRINKS.forEach((t, i) =>
    cand({
      id: `d${i}`, text: t, col: i, show: T.cols1 - 2 + i * 2.4, hide: T.loop - 12,
      ...(i === 0 ? { hops: { at: T.pick1, dur: 24, to: [inX[3], SZ] as [number, number], back: T.back } } : {}),
      ...(i === 2 ? { hops: { at: T.pick2, dur: 24, to: [inX[3], SZ] as [number, number] }, reads: (f: number) => readPress(f, 3), leaveAt: T.toLimit, leaveI: 3 } : {}),
    }),
  );
  STEPS.forEach((s, k) =>
    s.words.forEach((t, i) =>
      cand({
        id: `s${k}${i}`, text: t, col: i, show: s.at + 2, hide: (STEPS[k + 1]?.at ?? s.pick + 16) - 8,
        ...(i === s.win ? { hops: { at: s.pick, dur: Math.max(11, 20 - k * 2), to: spots[k] }, reads: (f: number) => readPress(f, 4 + k), leaveAt: T.toLimit, leaveI: 1 + (k % 3) } : {}),
      }),
    ),
  );

  /* ---------- the limit: a strong guess that is wrong ---------- */
  const auW = [widthOf('عاصمة'), widthOf('أستراليا')];
  const slotW3 = Math.max(widthOf('كانبرا'), widthOf('سيدني'));
  const auX = row([...auW, slotW3]);
  ['عاصمة', 'أستراليا'].forEach((t, i) =>
    add(`au${i}`, auW[i], (f) => (f < T.toLimit + 27 || f > T.toMark + 40 ? null : { x: auX[i] + arrive(f, T.toLimit + 29, i) + leave(f, T.toMark - 26, i), y: 0, z: SZ, press: press(f, T.read3 + 6 + i * 5, 12), color: C.coral, text: t })),
  );
  CITIES.forEach((t, i) =>
    cand({
      id: `c${i}`, text: t, col: i, show: T.cols3 - 2 + i * 2.4, hide: i === 2 ? T.truth - 16 : T.truth + 26,
      ...(i === 1
        ? {
            hops: { at: T.pick3, dur: 24, to: [auX[2], SZ] as [number, number] },
            // the right answer lands in its place: the wrong one is knocked out and ends up lying on the floor
            extra: (f: number, p: Pose) => {
              const q = at(f, T.truth - 3, 25, (x) => 1 - (1 - x) ** 2);
              const bounce = Math.sin(Math.PI * clamp((f - T.truth + 3) / 25)) * 1.7 + 0.28 * press(f, T.truth + 22, 9);
              if (f > T.toMark + 30) return { ...p, s: 0.001 };
              return { ...p, x: p.x + q * 0.55 + leave(f, T.toMark - 26, 1), z: p.z + q * 2.5, y: p.y + bounce, rx: (p.rx ?? 0) - q * (Math.PI / 2 + Math.PI * 2), rz: (p.rz ?? 0) + q * 0.16, mixTo: (p.mixTo ?? 0) * (1 - at(f, T.truth - 2, 8, ease.linear)) };
            },
          }
        : {}),
    }),
  );
  add('canberra', slotW3, (f) => (f < T.truth - 14 || f > T.toMark + 40 ? null : { x: auX[2] + leave(f, T.toMark - 26, 2), y: drop(f, T.truth - 14, T.truth, 9), z: SZ, rz: 0.14 * drop(f, T.truth - 14, T.truth, 1), sy: 1 - squash(f, T.truth, 0.14), color: C.mint, text: 'كانبرا' }));

  /* ---------- the mark: the viewer completes it too ---------- */
  const L = 'AIOLOGY'.split('');
  const lw = 1.02;
  const LC = [C.coral, C.yellow, C.mint, C.lavender, C.orange, C.coral, C.mint];
  const lx = (i: number) => (i - 3) * (lw + 0.1);
  L.forEach((t, i) => {
    const st = i === 6 ? T.lastLetter - 13 : T.lockup + i * 2.6;
    const land = i === 6 ? T.lastLetter : st + 12;
    add(`L${i}`, lw, (f) => (f < st ? null : {
      x: lx(i), y: drop(f, st, land, 9) + press(f, T.lastLetter + 1 + (6 - i) * 2.2, 15) * (i === 6 ? 0 : 0.34) + press(f, T.lastLetter + 50 + i * 2.6, 18) * 0.3, z: SZ,
      rz: (i % 2 ? 0.2 : -0.2) * drop(f, st, land, 1), sy: 1 - squash(f, land, 0.12), color: LC[i], text: t,
    }));
  });

  /* ---------- the model: base, columns, read-outs, slot ---------- */
  const base = new THREE.Mesh(glRoundedBox(7.1, BASE_H, 1.75, 0.2, 6), clay(C.lavender));
  base.castShadow = base.receiveShadow = true;
  scene.add(base);
  const baseBlob = mkBlob();
  const cols = COLX.map(() => {
    const m = new THREE.Mesh(glRoundedBox(1.5, 1, 1.08, 0.12, 5), clay('#CDBCE3'));
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  });
  const reads2 = COLX.map(() => { const [p, m] = plane(); scene.add(p); return [p, m] as const; });
  const [name, nameM] = plane();
  scene.add(name);
  const [slot, slotM] = plane(1);
  scene.add(slot);
  const slots = [
    { x: hookX[1], w: hookW[1], from: T.slotIn, to: T.khairLand - 3 },
    { x: inX[3], w: slotW1, from: T.sentenceIn + 18, to: T.pick1 + 18, slide: true },
    { x: inX[3], w: slotW1, from: T.back + 10, to: T.pick2 + 18 },
    { x: auX[2], w: slotW3, from: T.toLimit + 48, to: T.pick3 + 18 },
    { x: lx(6), w: lw, from: T.lockup + 16, to: T.lastLetter - 3 },
  ];
  const camera = new THREE.PerspectiveCamera(24, 9 / 16, 0.5, 120);
  return { scene, camera, lights, actors, base, baseBlob, cols, reads2, name, nameM, slot, slotM, slots, setLabel };
};

/* ---------- the camera: one move through the whole film ---------- */
type Cam = { w: number; tx: number; ty: number; tz: number; pitch: number; yaw: number; lift: number };
const camKeys: [number, Cam][] = [
  [-40, { w: 4.9, tx: 0, ty: 0.9, tz: 1.7, pitch: 9, yaw: 12, lift: 0.06 }],
  [-1, { w: 5.5, tx: 0, ty: 0.9, tz: 1.7, pitch: 13, yaw: -6, lift: 0.1 }],
  [T.khairFall + 6, { w: 5.1, tx: 0, ty: 0.8, tz: 1.7, pitch: 12, yaw: 5, lift: 0.1 }],
  [T.toModel, { w: 8.8, tx: 0, ty: 1.6, tz: 0, pitch: 18, yaw: 5, lift: 0.17 }],
  [T.sentenceIn, { w: 8.7, tx: 0, ty: 1.0, tz: 0, pitch: 19, yaw: -4, lift: 0.17 }],
  [T.cols1 - 4, { w: 8.9, tx: 0, ty: 1.9, tz: 0, pitch: 19, yaw: 4, lift: 0.2 }],
  [T.pick1 + 4, { w: 8.6, tx: 0, ty: 1.5, tz: 0.4, pitch: 20, yaw: -3, lift: 0.2 }],
  [T.back, { w: 8.5, tx: 0, ty: 1.4, tz: 0.6, pitch: 18, yaw: 4, lift: 0.21 }],
  [T.read2, { w: 8.9, tx: 0, ty: 1.9, tz: 0, pitch: 19, yaw: -4, lift: 0.2 }],
  [T.pick2 + 4, { w: 8.7, tx: 0, ty: 1.6, tz: 0.4, pitch: 20, yaw: 2, lift: 0.2 }],
  [T.loop - 6, { w: 9.3, tx: 0, ty: 1.2, tz: 1.6, pitch: 33, yaw: -4, lift: 0.25 }],
  [T.written - 18, { w: 8.3, tx: 0, ty: 0.3, tz: 2.6, pitch: 37, yaw: 3, lift: 0.17 }],
  [T.toLimit + 4, { w: 8.9, tx: 0, ty: 1.9, tz: 0, pitch: 19, yaw: -4, lift: 0.2 }],
  [T.truth - 14, { w: 8.4, tx: 0, ty: 1.0, tz: 1.9, pitch: 33, yaw: 4, lift: 0.16 }],
  [T.toMark - 6, { w: 9.2, tx: 0, ty: 0.9, tz: 1.7, pitch: 13, yaw: -7, lift: 0 }],
  [T.lastLetter - 6, { w: 9.0, tx: 0, ty: 0.5, tz: 1.7, pitch: 12, yaw: 4, lift: -0.06 }],
  [T.lastLetter + 46, { w: 8.6, tx: 0, ty: 0.5, tz: 1.7, pitch: 13, yaw: -3, lift: -0.06 }],
];
export const camAt = (f: number): Cam => {
  const v = (k: keyof Cam) => follow(f, camKeys.map(([t, c]) => [t, c[k]] as const), 17);
  return { w: v('w') * (1 - 0.006 * Math.sin(f / 37)), tx: v('tx'), ty: v('ty') + 0.05 * Math.sin(f / 41), tz: v('tz'), pitch: v('pitch') + 0.5 * Math.sin(f / 53), yaw: v('yaw') + 1.1 * Math.sin(f / 47), lift: v('lift') };
};

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();
export const draw = (w: World, state: { f: number }, r: THREE.WebGLRenderer) => {
  const { f } = state;
  for (const a of w.actors) {
    const p = a.pose(f);
    a.group.visible = !!p && Math.abs(p.x) < 10.5;
    if (!p || !a.group.visible) { a.blob(0, 0, 1, 1, 0); continue; }
    const s = p.s ?? 1;
    const sy = (p.sy ?? 1) * (1 - 0.13 * (p.press ?? 0));
    const sx = 1 + (1 - sy) * 0.45;
    a.group.scale.set(s * sx, s * sy, s * sx);
    a.group.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
    // rest on the lowest point whatever the turn: a lying block sits on its back
    const lift = (H / 2) * Math.abs(Math.cos(p.rx ?? 0)) + (D / 2) * Math.abs(Math.sin(p.rx ?? 0));
    a.group.position.set(p.x, p.y + lift * s * sy, p.z);
    tmpA.set(p.color);
    if (p.mixTo) tmpA.lerp(tmpB.set(p.to ?? p.color), p.mixTo);
    a.mat.color.copy(tmpA);
    w.setLabel(a.face, a.fmat, label(p.text ?? ''));
    const near = clamp(1 - p.y / 1.6);
    a.blob(p.x, p.z + 0.03, (a.w + 0.62) * s, (D + 0.62) * s, 0.42 * near * near);
  }
  const up = baseUp(f);
  w.base.visible = up > 0.002;
  w.base.scale.set(0.9 + 0.1 * up, Math.max(0.001, up), 0.9 + 0.1 * up);
  w.base.position.set(0, (BASE_H * up) / 2, BASE_Z);
  w.baseBlob(0, BASE_Z + 0.04, 8.0 * up, 2.6, 0.42 * up);
  w.cols.forEach((m, i) => {
    const h = colH(f, i);
    // rounded ends keep their radius: the column is a full solid that slides up out of the base
    m.visible = h > -0.03 && up > 0.5;
    m.scale.set(1, h + 0.3, 1);
    m.position.set(COLX[i], BASE_H + (h - 0.3) / 2, BASE_Z);
  });
  const vals = COLX.map((_, i) => percent(f, i));
  const on = clamp((Math.max(...vals) - 1) / 6);
  w.reads2.forEach(([p, m], i) => {
    p.visible = up > 0.6 && on > 0.02;
    p.position.set(COLX[i], BASE_H / 2, BASE_Z + 0.885);
    m.opacity = clamp(on * 1.6 - 0.5);
    if (p.visible) w.setLabel(p, m, label(`${Math.round(vals[i])}%`, 0.42));
  });
  w.name.visible = up > 0.6 && on < 0.98;
  w.name.position.set(0, BASE_H / 2, BASE_Z + 0.885);
  w.nameM.opacity = clamp((up - 0.6) / 0.3) * clamp(1 - on * 4);
  if (w.name.visible) w.setLabel(w.name, w.nameM, label('نموذج لغة', 0.42));

  const sl = w.slots.find((s) => f >= s.from && f < s.to);
  w.slot.visible = !!sl;
  if (sl) {
    const p = approach(f, sl.from - 1, 3.2);
    const breath = 1 + 0.025 * Math.sin((f - sl.from) / 5.2);
    w.setLabel(w.slot, w.slotM, slotTex(sl.w));
    w.slot.scale.multiplyScalar(Math.max(0.001, p * breath));
    w.slot.position.set(sl.x, H / 2 + 0.03, SZ);
    w.slotM.opacity = clamp((sl.to - f) / 4);
  }
  const c = camAt(f);
  const dist = (c.w * (16 / 9)) / (2 * Math.tan((12 * Math.PI) / 180));
  const y = (c.yaw * Math.PI) / 180;
  const pi = (c.pitch * Math.PI) / 180;
  // the subject sits a little under the middle: the title has the top of the frame
  const lift = c.w * c.lift;
  w.camera.position.set(c.tx + dist * Math.sin(y) * Math.cos(pi), c.ty + lift + dist * Math.sin(pi), c.tz + dist * Math.cos(y) * Math.cos(pi));
  w.camera.lookAt(c.tx, c.ty + lift, c.tz);
  w.camera.updateProjectionMatrix();
  for (const l of w.lights) {
    l.position.set(l.userData.ox, l.userData.oy, l.userData.oz + 1);
    l.target.position.set(0, 0, 1);
  }
  r.render(w.scene, w.camera);
};
