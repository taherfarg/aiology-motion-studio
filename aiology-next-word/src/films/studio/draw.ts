// The camera and the order of things: start inside the poster, pull back into the room, end inside the last one.
import * as THREE from 'three';
import { cl, H, mix, Offline, seg, Shot, smooth, v3, W, whip } from '../signal/gl';
import { give as keep, press } from '../collage/draw';
import { buildDesk, N, on, STAGE_H } from './desk';
import { AT, at, T } from './time';
import { cursors, paint, ST, UH, UW } from './ui';
export { assets } from '../collage/draw';
export const give = keep;

// ---------------------------------------------------------------- the posters: finished frames when they exist, drawn live when not
/** the film whose finished frames play on the stage */
export const plates = 'collage';
const prints = AT.slice(1).map((a) => a - 9), got = new Map<number, HTMLImageElement>();
export const need = (f: number) => [f, ...prints];
export const plate = (f: number, im: HTMLImageElement) => { got.forEach((_, k) => { if (k !== f && !prints.includes(k)) got.delete(k); }); got.set(f, im); };
let live: ReturnType<typeof press> | null = null;
const pour = (c: CanvasRenderingContext2D, f: number) => { const im = got.get(f), k = c.canvas; if (im) c.drawImage(im, 0, 0, k.width, k.height); else { live ??= press(1); live(c, f, 8, k.width, k.height); } };

// ---------------------------------------------------------------- the camera
type Pose = { p: THREE.Vector3; t: THREE.Vector3; fov: number; ap: number };
const sc = on(ST.x + ST.w / 2, ST.y + ST.h / 2), FULL: Pose = (() => { const fov = 30, d = STAGE_H / 2 / Math.tan((fov * Math.PI) / 360); return { p: sc.clone().addScaledVector(N, d), t: sc.clone(), fov, ap: 0 }; })();
/** near the stage: k = 1 fills the frame, smaller shows more round it; turn it a little left or right, up or down */
const close = (k: number, yaw = 0, pitch = 0, dx = 0, dy = 0): Pose => { const d = STAGE_H / 2 / Math.tan((30 * Math.PI) / 360) / k, t = on(ST.x + ST.w / 2 + dx, ST.y + ST.h / 2 + dy), dir = N.clone().applyAxisAngle(v3(0, 1, 0), (yaw * Math.PI) / 180), side = v3(0, 1, 0).cross(dir).normalize(); dir.applyAxisAngle(side, (-pitch * Math.PI) / 180); return { p: t.clone().addScaledVector(dir, d), t, fov: 30, ap: 0.1 }; };
const room = (p: [number, number, number], t: [number, number, number], fov: number, ap = 0.16): Pose => ({ p: v3(...p), t: v3(...t), fov, ap });
const A = AT;
/** [arrives on, travel in frames, the pose, where it drifts to until the next one leaves] */
const CAM: [number, number, Pose, Pose][] = [
  [0, 0, FULL, FULL],
  [52, 34, room([-20, 35, 84], [-2.6, 7.2, 12], 38), room([-13, 33, 80], [-2.8, 7.4, 12], 37)],
  [A[2] + 6, 16, close(0.66, -24, 8, 170, 60), close(0.7, -14, 6, 150, 30)],
  [A[3] + 6, 16, room([20, 25, 72], [-5, 7.6, 9], 36), room([13, 24, 66], [-5.4, 8, 8.5], 35)],
  [A[4] + 6, 16, close(0.62, 18, 5, 260, 40), close(0.66, 13, 5, 220, 40)],
  [A[4] + 36, 13, close(0.95, 6, 2, 20, 20), close(0.98, 2, 1, 10, 10)],
  [A[5] + 5, 16, close(0.57, -21, 13, 250, 200), close(0.6, -17, 11, 230, 180)],
  [A[5] + 40, 14, close(0.94, -7, 2, 20, 20), close(0.98, -2, 1, 8, 10)],
  [A[6] + 6, 17, room([-32, 22, 68], [-7.6, 7.8, 8], 38), room([-27, 21, 64], [-8, 8, 8], 37)],
  [A[6] + 52, 14, close(0.9, 8, 2, 30, 30), close(0.97, 2, 1, 10, 10)],
  [A[7] + 6, 16, close(0.62, 22, 6, 300, 0), close(0.64, 16, 6, 280, 20)],
  [A[7] + 36, 13, close(0.95, 5, 2, 16, 20), close(0.98, 1, 1, 6, 10)],
  [A[8] + 14, 18, FULL, FULL],
  [A[9] + 8, 20, room([-12, 40, 84], [-3.2, 6.6, 14], 39), room([-9, 36, 78], [-3.6, 7, 13], 37)],
  [A[9] + 44, 15, close(0.95, -5, 2, 18, 10), close(0.98, -1, 1, 8, 6)],
  [A[10] + 8, 18, room([14, 52, 88], [-1.4, 4, 19], 40), room([5, 47, 86], [-1.8, 4.6, 18], 39)],
  [A[11] + 5, 24, FULL, FULL],
];
const lerp = (a: Pose, b: Pose, k: number): Pose => ({ p: a.p.clone().lerp(b.p, k), t: a.t.clone().lerp(b.t, k), fov: mix(a.fov, b.fov, k), ap: mix(a.ap, b.ap, k) });
const pose = (f: number): Pose => {
  let i = 0; while (i + 1 < CAM.length && f >= CAM[i + 1][0] - CAM[i + 1][1]) i++; const rest = (j: number, g: number) => { const [a, , p, q] = CAM[j], n = CAM[j + 1], b = n ? n[0] - n[1] : T.end; return lerp(p, q, cl((g - a + 4) / Math.max(1, b - a + 8))); };
  const [a, d] = CAM[i], k = d ? whip(seg(f, a - d, a), 2) : 1; return k < 1 ? lerp(rest(i - 1, f), rest(i, f), k) : rest(i, f);
};
/** 0 far, 1 the poster fills the picture: the timeline draws this line while the film runs */
export const nearness = (f: number) => { const p = pose(f), d = p.p.distanceTo(p.t) * Math.tan((p.fov * Math.PI) / 360); return cl((STAGE_H / 2 / d - 0.25) / 0.75); };
const inside = (f: number) => { const p = pose(f); return p.p.distanceTo(FULL.p) + p.t.distanceTo(FULL.t) * 2; };

let R: Offline | null = null, gl: HTMLCanvasElement, world: ReturnType<typeof buildDesk>, uiC: CanvasRenderingContext2D, plC: CanvasRenderingContext2D, uiT: THREE.CanvasTexture, plT: THREE.CanvasTexture;
const tex = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d', { willReadFrequently: true })!, t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return [c, t] as const; };
const speed = (f: number) => { const a = pose(f - 0.5), b = pose(f + 0.5); return a.p.distanceTo(b.p) / a.p.distanceTo(a.t) + (2 * a.t.distanceTo(b.t)) / a.p.distanceTo(a.t); };
export const samples = (f: number) => { const v = speed(f); return inside(f) < 0.02 ? 1 : v > 0.03 ? 24 : v > 0.008 ? 18 : 12; };
/** the colour of the light each third of the screen throws into the room */
let tiny: CanvasRenderingContext2D | null = null;
const shine = () => { if (!tiny) { const k = document.createElement('canvas'); k.width = 48; k.height = 30; tiny = k.getContext('2d', { willReadFrequently: true })!; } const c = tiny; c.imageSmoothingQuality = 'high'; c.drawImage(uiC.canvas, 0, 0, 48, 30); c.globalCompositeOperation = 'destination-over'; c.drawImage(plC.canvas, (ST.x / UW) * 48, (ST.y / UH) * 30, (ST.w / UW) * 48, (ST.h / UH) * 30); c.globalCompositeOperation = 'source-over'; const d = c.getImageData(0, 0, 48, 30).data; return [0, 1, 2].map((q) => { const v = v3(0, 0, 0); let n = 0; for (let y = 2; y < 28; y++) for (let x = q * 16 + 1; x < q * 16 + 15; x++, n++) { const i = (y * 48 + x) * 4; v.x += (d[i] / 255) ** 2.2; v.y += (d[i + 1] / 255) ** 2.2; v.z += (d[i + 2] / 255) ** 2.2; } return v.multiplyScalar(1 / n); }); };
const flat = (out: CanvasRenderingContext2D, f: number) => { pour(out, f); const a = f < 60 ? smooth(seg(f, 2, 8)) : f < A[9] ? smooth(seg(f, A[8] + 8, A[8] + 14)) : 1 - smooth(seg(f, A[11] - 2, A[11] + 6)); if (a > 0) { out.save(); out.globalAlpha = a; const k = W / ST.w; out.scale(k, H / ST.h); out.translate(-ST.x, -ST.y); cursors(out, f); out.restore(); } };
export const frame = (out: CanvasRenderingContext2D, f: number, n = samples(f), scale = 1) => {
  out.imageSmoothingQuality = 'high'; const far = inside(f), solo = far < 0.02; if (solo) return flat(out, f);
  if (!R) {
    gl = document.createElement('canvas'); R = new Offline(gl, scale, 1024); [uiC, uiT] = tex(UW, UH); [plC, plT] = tex(W, H); const pr = prints.map((p) => { const [c, t] = tex(540, 960); pour(c, p); t.needsUpdate = true; return t; }); world = buildDesk(uiT, plT, pr);
  }
  paint(uiC, f, nearness); uiT.needsUpdate = true; pour(plC, f); plT.needsUpdate = true; const i = at(f), u = f - A[i], flash = i === 6 && u >= 30 ? Math.exp(-(u - 30) / 4) : 0;
  const light = shine(); R.begin(); for (let j = 0; j < n; j++) { const t = f + 0.5 * ((j + 0.5) / n - 0.5), q = pose(t), s = 0.12 * (1 - nearness(t)), p = q.p.clone().add(v3(s * Math.sin(t / 19), s * Math.sin(t / 27 + 1), 0)), cam: Shot['cam'] = { p, t: q.t, fov: q.fov, ap: q.ap, near: 0.5, far: 500 }; R.sample(world(t, cam, flash, light), j, n, 1 / n); }
  R.end({ bloom: 0.07, sat: 1.04 }, f); out.drawImage(gl, 0, 0, W, H); const mixIn = 1 - smooth(seg(far, 0.02, 0.3)); if (mixIn > 0) { out.save(); out.globalAlpha = mixIn; flat(out, f); out.restore(); }
};
