import { G, H, kick, outE, rnd, seg, W } from '../lie/engine';
import { sheet } from './posters';
import { at, AT, B, T } from './time';
export const assets = ['ball', 'phone', 'bust', 'hand', 'chess', 'camera', 'tape', 'cell', 'horn', 'dart', 'board', 'paper'];
/** the photographs, handed over once before the first frame */
export const held = new Map<string, HTMLImageElement>();
export const give = (n: string, im: HTMLImageElement) => { held.set(n, im); };
/** One instant. Slams shake the camera on the beat. */
export const instant = (g: G, f: number) => {
  const i = at(f + 5), a = AT[i], u = f - a, s = (n: number, amp: number) => kick(f, n - 0.3, amp, 8), hit = s(a + 9, 1) + s(a + 30, 0.55); g.font = 'AlexV';
  g.cam(hit * 9 * (i % 2 ? 1 : -1), hit * 13, 1 + 0.075 * (1 - outE(seg(f, -1, 13))) + 0.012 * hit + 0.006 * Math.exp(-(((f + 0.3) % B) / 4)), hit * 0.45 * (i % 2 ? 1 : -1)); if (i > 0 && u < 6) sheet(g, f, i - 1); sheet(g, f, i);
};
/** many instants where something flies, few where the sheet only breathes */
export const samples = (f: number) => { const i = at(f + 5), u = f - AT[i]; return u < 12 || (u >= 28 && u < 40) || (i === 8 && u < 46) || (i === 11 && u < 26) ? 24 : 8; };
const hal = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
/** A renderer at one size. The film uses one at full size; the studio on the laptop keeps its own smaller one. */
export const press = (scale = 1) => {
  let g: G | null = null; return (out: CanvasRenderingContext2D, f: number, n = samples(f), w = W, h = H) => {
    if (!g) { g = new G(document.createElement('canvas'), scale); held.forEach((im, k) => g!.give(k, im, k === 'paper')); }
    g.begin(); for (let i = 0; i < n; i++) { g.open(hal(i + 1, 2) - 0.5, hal(i + 1, 3) - 0.5, 0, 0); instant(g, Math.min(T.end - 1, Math.max(0, f + 0.5 * ((i + 0.5) / n - 0.5)))); g.close(1 / n); }
    const a = AT[at(f)], q = Math.abs(kick(f, a + 9, 1, 7)); g.end({ ca: 0.02 * q, warp: 0, grain: 0.05 }, Math.floor(f / 2) + 0.31 * rnd(f)); out.drawImage(g.k, 0, 0, w, h);
  };
};
let main: ReturnType<typeof press> | null = null;
export const frame = (out: CanvasRenderingContext2D, f: number, n = samples(f), scale = 1) => { main ??= press(scale); main(out, f, n); };
