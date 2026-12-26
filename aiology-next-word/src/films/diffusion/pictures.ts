// The pictures, drawn in code: a colour and a height for every cell of the board.
import { clamp } from '../../kit';
import type { Img } from './timeline';

export const G = 42;
const W = { ink: '#252525', orange: '#F4A261', coral: '#FF6B4A', yellow: '#F5BB42', mint: '#47B78A', lav: '#A78BCE', white: '#FFFFFF' };
type Cell = { c: string; h: number };
type P = (x: number, y: number) => Cell; // x, y in 0..1, y down

const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
const dome = (e: number) => Math.sqrt(clamp(e));
const cap = (x: number, y: number, ax: number, ay: number, bx: number, by: number, r: number) => {
  const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
  return 1 - Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) / r;
};
const tri = (x: number, y: number, a: number[], b: number[], c: number[]) => {
  const s = (p: number[], q: number[]) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const d = [s(a, b), s(b, c), s(c, a)];
  return d.every((v) => v >= 0) || d.every((v) => v <= 0);
};

const cat = (o: { bg?: P; shut?: boolean; shades?: boolean; suit?: boolean }): P => (x, y) => {
  const m = Math.abs(x - 0.5);
  let r: Cell = o.bg ? o.bg(x, y) : { c: '#E9DFF6', h: 0 };
  // body
  const b = ell(x, y, 0.5, 1.02, 0.33, 0.27);
  if (b > 0) r = o.suit ? { c: m < 0.035 ? W.coral : '#F4F1F8', h: 0.35 + 0.35 * dome(b) } : { c: m < 0.13 ? '#FFE9CF' : W.orange, h: 0.3 + 0.35 * dome(b) };
  if (o.suit) {
    const ring = ell(x, y, 0.5, 0.5, 0.445, 0.42);
    if (ring > 0) r = { c: ring < 0.17 ? '#FFFFFF' : '#CFE9F5', h: ring < 0.17 ? 0.85 : 0.18 };
  }
  // ears
  const mx = 0.5 - m;
  if (tri(mx, y, [0.17, o.suit ? 0.2 : 0.1], [0.2, 0.44], [0.42, 0.27])) r = { c: W.orange, h: 0.42 };
  if (tri(mx, y, [0.215, o.suit ? 0.25 : 0.185], [0.235, 0.38], [0.35, 0.29])) r = { c: '#F58F7C', h: 0.3 };
  // head
  const h = ell(x, y, 0.5, 0.52, o.suit ? 0.325 : 0.36, o.suit ? 0.28 : 0.305);
  if (h > 0) {
    const z = 0.45 + 0.75 * dome(h);
    r = { c: W.orange, h: z };
    if (y < 0.36 && (m < 0.022 || Math.abs(m - 0.085) < 0.022)) r.c = '#DD7B3C';
    if (Math.abs(y - 0.55 - 0.1 * m) < 0.014 && m > 0.27) r.c = '#DD7B3C';
    if (Math.abs(y - 0.62 - 0.1 * m) < 0.014 && m > 0.27) r.c = '#DD7B3C';
    const muz = Math.max(ell(m, y, 0.055, 0.645, 0.095, 0.075), ell(x, y, 0.5, 0.7, 0.07, 0.05));
    if (muz > 0) r = { c: '#FFF3E2', h: z + 0.16 * dome(muz) + 0.05 };
    const e = ell(m, y, 0.165, 0.5, 0.068, 0.082);
    if (o.shut) {
      if (m > 0.095 && m < 0.235 && Math.abs(y - 0.515 - 0.05 * (1 - ((m - 0.165) / 0.07) ** 2)) < 0.014) r = { c: W.ink, h: z + 0.05 };
    } else if (e > 0) {
      r = { c: W.ink, h: z + 0.1 * dome(e) };
      if (ell(x, y, x < 0.5 ? 0.31 : 0.64, 0.465, 0.026, 0.026) > 0) r.c = W.white;
    }
    if (ell(x, y, 0.5, 0.6, 0.042, 0.028) > 0) r = { c: W.coral, h: z + 0.3 };
    const k = Math.floor(m * G); // a small cat smile, cell by cell from the middle
    if (k < 4 && Math.floor(y * G) === (k === 0 || k === 3 ? 29 : 30)) r = { c: W.ink, h: z + 0.12 };
  }
  if (o.shades) {
    const q = Math.max(Math.abs(m - 0.17) / 0.135, Math.abs(y - 0.495) / 0.085);
    if (q < 1 || (Math.abs(y - 0.45) < 0.018 && m < 0.37)) {
      r = { c: q < 0.72 && Math.abs(x - (x < 0.5 ? 0.3 : 0.64) + (y - 0.49) * 0.7) < 0.022 ? W.white : q < 0.78 ? W.ink : W.coral, h: 1.42 };
    }
  }
  return r;
};
const space: P = (x, y) => {
  let r: Cell = { c: W.lav, h: 0 };
  for (const [a, b, s] of [[0.07, 0.12, 0.03], [0.9, 0.08, 0.035], [0.05, 0.62, 0.025], [0.95, 0.5, 0.025], [0.78, 0.03, 0.02], [0.24, 0.05, 0.02]]) if (Math.abs(x - a) + Math.abs(y - b) < s) r = { c: '#FFE08A', h: 0.35 };
  const p = ell(x, y, 0.93, 0.88, 0.13, 0.12);
  if (p > 0) r = { c: Math.abs(y - 0.87) < 0.018 ? '#FFD9A0' : W.coral, h: 0.6 * dome(p) };
  return r;
};
const flower: P = (x, y) => {
  let r: Cell = { c: '#FFEFC9', h: 0 };
  if (Math.abs(x - 0.5 - 0.03 * Math.sin(y * 9)) < 0.028 && y > 0.5) r = { c: W.mint, h: 0.35 };
  for (const s of [-1, 1]) {
    const u = (x - 0.5) * s;
    const l = ell(u * 0.8 + (y - 0.8) * 0.6, (y - 0.8) * 0.8 - u * 0.6, 0.13, -0.09, 0.14, 0.06);
    if (l > 0) r = { c: s < 0 ? W.mint : '#3BA178', h: 0.2 + 0.4 * dome(l) };
  }
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + 0.2;
    const e = ell(x, y, 0.5 + 0.2 * Math.cos(a), 0.38 + 0.2 * Math.sin(a), 0.115, 0.115);
    if (e > 0) { const z = 0.3 + 0.6 * dome(e); if (z > r.h) r = { c: k % 2 ? W.coral : '#FF8A6E', h: z }; }
  }
  const c = ell(x, y, 0.5, 0.38, 0.13, 0.13);
  if (c > 0) r = { c: ell(x, y, 0.5, 0.38, 0.07, 0.07) > 0 ? '#E39A1F' : W.yellow, h: 0.75 + 0.5 * dome(c) };
  return r;
};
/** Six fingers on purpose: [tip x, tip y, base x, base y, radius], in counting order. */
export const FINGERS = [[0.09, 0.5, 0.33, 0.74, 0.068], [0.225, 0.19, 0.335, 0.6, 0.06], [0.385, 0.085, 0.42, 0.56, 0.062], [0.54, 0.075, 0.52, 0.56, 0.062], [0.69, 0.13, 0.62, 0.58, 0.06], [0.845, 0.27, 0.69, 0.64, 0.056]];
export const fingerAt = (x: number, y: number) => {
  let best = -1; let v = 0;
  FINGERS.forEach((f, i) => { const c = cap(x, y, f[0], f[1], f[2], f[3], f[4]); if (c > v && y < 0.72) { v = c; best = i; } });
  return ell(x, y, 0.51, 0.74, 0.235, 0.235) > 0 ? -1 : best;
};
const hand: P = (x, y) => {
  let r: Cell = { c: '#D3EFE3', h: 0 };
  if (Math.abs(x - 0.51) < 0.15 && y > 0.8) r = { c: y > 0.93 ? W.lav : '#EFB08A', h: 0.6 };
  FINGERS.forEach((f) => { const c = cap(x, y, f[0], f[1], f[2], f[3], f[4]); if (c > 0) { const z = 0.35 + 0.5 * Math.sqrt(c); if (z > r.h) r = { c: '#F3B691', h: z }; } });
  const p = ell(x, y, 0.51, 0.74, 0.235, 0.215);
  if (p > 0) r = { c: '#EFAE88', h: 0.5 + 0.5 * dome(p) };
  return r;
};
const house: P = (x, y) => {
  let r: Cell = { c: y > 0.8 ? '#8CD3B4' : '#DDF1FA', h: y > 0.8 ? 0.15 : 0 };
  if (ell(x, y, 0.83, 0.17, 0.1, 0.1) > 0) r = { c: W.yellow, h: 0.3 };
  if (Math.abs(x - 0.47) < 0.27 && y > 0.45 && y < 0.86) r = { c: '#FFE3C2', h: 0.6 };
  if (tri(x, y, [0.47, 0.16], [0.12, 0.48], [0.82, 0.48])) r = { c: W.coral, h: 0.8 };
  if (Math.abs(x - 0.47) < 0.075 && y > 0.6 && y < 0.86) r = { c: W.lav, h: 0.7 };
  if (Math.abs(Math.abs(x - 0.47) - 0.18) < 0.05 && Math.abs(y - 0.6) < 0.05) r = { c: W.yellow, h: 0.7 };
  return r;
};
const fish: P = (x, y) => {
  let r: Cell = { c: '#CDEBF5', h: 0 };
  if (tri(x, y, [0.7, 0.5], [0.93, 0.27], [0.93, 0.73])) r = { c: W.coral, h: 0.4 };
  const b = ell(x, y, 0.43, 0.5, 0.33, 0.22);
  if (b > 0) r = { c: Math.abs(((x + 0.02) % 0.18) - 0.09) < 0.035 && x > 0.3 ? '#FFF3E2' : W.orange, h: 0.4 + 0.6 * dome(b) };
  if (ell(x, y, 0.24, 0.45, 0.045, 0.045) > 0) r = { c: W.ink, h: 0.9 };
  return r;
};
const cup: P = (x, y) => {
  let r: Cell = { c: '#FFE6DF', h: 0 };
  const h = Math.hypot(x - 0.73, (y - 0.58));
  if (h < 0.16 && h > 0.09) r = { c: W.mint, h: 0.5 };
  if (Math.abs(x - 0.45) < 0.25 - (y - 0.4) * 0.12 && y > 0.4 && y < 0.8) r = { c: y < 0.46 ? '#7A4A32' : W.mint, h: 0.8 };
  if (Math.abs(y - 0.86) < 0.03 && Math.abs(x - 0.46) < 0.34) r = { c: W.white, h: 0.4 };
  for (const s of [0.35, 0.47, 0.59]) if (Math.abs(x - s - 0.025 * Math.sin(y * 30)) < 0.018 && y > 0.17 && y < 0.34) r = { c: W.white, h: 0.3 };
  return r;
};
const tree: P = (x, y) => {
  let r: Cell = { c: y > 0.84 ? W.yellow : '#EEE6F8', h: 0 };
  if (Math.abs(x - 0.5) < 0.05 && y > 0.5 && y < 0.9) r = { c: '#B9774D', h: 0.4 };
  for (const [a, b, q] of [[0.5, 0.32, 0.22], [0.33, 0.47, 0.17], [0.67, 0.47, 0.17]]) { const e = ell(x, y, a, b, q, q); if (e > 0) { const z = 0.3 + 0.7 * dome(e); if (z > r.h) r = { c: a === 0.5 ? W.mint : '#3BA178', h: z }; } }
  for (const [a, b] of [[0.42, 0.28], [0.6, 0.36], [0.3, 0.48], [0.7, 0.5], [0.5, 0.48]]) if (ell(x, y, a, b, 0.032, 0.032) > 0) r = { c: W.coral, h: 1.1 };
  return r;
};
const P0: Record<Img, P> = { cat: cat({}), blink: cat({ shut: true }), shades: cat({ shades: true }), astro: cat({ suit: true, bg: space }), astroBlink: cat({ suit: true, bg: space, shut: true }), flower, hand, house, fish, cup, tree };
const cache = new Map<Img, Cell[]>();
/** Row by row from the top left. */
export const picture = (k: Img): Cell[] => {
  let r = cache.get(k);
  if (!r) {
    r = Array.from({ length: G * G }, (_, i) => P0[k](((i % G) + 0.5) / G, (Math.floor(i / G) + 0.5) / G));
    cache.set(k, r);
  }
  return r;
};
