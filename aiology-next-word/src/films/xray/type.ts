// Words arrive the way everything here does: a beam crosses them, right to left.
import { cl, Col, G, kick, outE, rnd, seg } from '../lie/engine';
export const C = { ink: '#0E1116', white: '#FFFFFF', sign: '#FFC800', red: '#FF2D1C', go: '#00B368', night: '#04060B', cool: '#F4F7FA' };
/** the part of the picture no app covers: x -480..420, y -852..640 */
export const X = 420, WIDE = 900;
export const fit = (g: G, t: string, size: number, w = WIDE, wt = 800) => Math.min(size, (size * w) / g.width(t, size, wt));
type O = { w?: number; al?: number; beam?: Col; len?: number; out?: number; hit?: boolean };
/** x is the right edge, y the baseline; u counts frames from its cue */
export const words = (g: G, t: string, x: number, y: number, size: number, c: Col, u: number, o: O = {}) => {
  if (u < -1) return; const wt = o.w ?? 800, w = g.width(t, size, wt), L = o.len ?? 9, p = outE(seg(u, 0, L)), q = o.out === undefined ? 0 : seg(u, o.out, o.out + 6), pad = size * 0.14, e = x + pad - (w + 2 * pad) * p, r = x + pad - (w + 2 * pad) * q * q; if (r <= e + 1) return;
  const k = o.hit ? 1 + 0.028 * kick(u, L * 0.35, 1, 9) : 1; g.push(); if (k !== 1) { g.move(x - w / 2, y - size * 0.3); g.scale(k); g.move(-(x - w / 2), -(y - size * 0.3)); } g.text(t, x, y, size, c, { w: wt, al: o.al, clip: [e, y - size * 1.2, r, y + size * 0.62] }); if (u >= 0 && p < 0.995) { g.rect(e, y - size * 0.3, 26, size * 1.4, 13, o.beam ?? C.red, { al: 0.35, blur: 20 }); g.rect(e, y - size * 0.3, 5, size * 1.36, 0, o.beam ?? C.red); } g.pop();
};
/** an airport sign: black on yellow, wiped open from the right */
export const sign = (g: G, t: string, x: number, y: number, size: number, u: number, o: { bg?: Col; c?: Col; num?: string; out?: number; w?: number } = {}) => {
  if (u < 0) return; const wt = o.w ?? 800, tw = g.width(t, size, wt), px = size * 0.42, nw = o.num ? size * 1.5 : 0, w = tw + 2 * px + nw, h = size * 1.62, p = outE(seg(u, 0, 9)) * (o.out === undefined ? 1 : 1 - outE(seg(u, o.out, o.out + 7))); if (p < 0.004) return; const bg = o.bg ?? C.sign, c = o.c ?? C.ink, ltr = !/[\u0600-\u06ff]/.test(t), clip = ltr ? [x - w - 2, y - h, x - w + w * p, y + h] : [x - w * p, y - h, x + 2, y + h];
  g.rect(x - w / 2, y, w, h, 10, bg, { clip }); if (o.num) { g.rect(x - nw / 2, y, nw, h, 10, c, { clip }); g.rect(x - nw + 8, y, 16, h, 0, c, { clip }); g.text(o.num, x - nw / 2 + g.width(o.num, size * 1.05, 800) / 2, y + size * 0.4, size * 1.05, bg, { w: 800, clip: clip as [number, number, number, number] }); } g.text(t, x - nw - px, y + size * 0.36, size, c, { w: wt, clip: clip as [number, number, number, number] });
};
/** the machine has found something: four corners close on it, then a word */
export const lock = (g: G, x: number, y: number, w: number, h: number, u: number, c: Col = C.red, t = 'ممنوع', out = 999) => {
  if (u < 0) return; const p = outE(seg(u, 0, 8)), k = 1 + 0.55 * (1 - p) + 0.03 * kick(u, 5, 1, 7), W = w * k, H0 = h * k, L = 74, th = 11, a = cl(u / 2) * (1 - seg(u, out, out + 4)) * (u < 12 && Math.floor(u / 3) % 2 ? 0.35 : 1); if (a <= 0) return;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const X0 = x + (sx * W) / 2, Y0 = y + (sy * H0) / 2; g.rect(X0 - (sx * L) / 2, Y0, L, th, 0, c, { al: a }); g.rect(X0, Y0 - (sy * L) / 2, th, L, 0, c, { al: a }); }
  if (t && u > 5) { const s = 46, tw = g.width(t, s), q = outE(seg(u, 5, 12)), bw = tw + 44, bh = 74, bx = x + W / 2 + th / 2; g.rect(bx - (bw * q) / 2, y - H0 / 2 - bh / 2 + th / 2, bw * q, bh, 0, c, { al: 1 - seg(u, out, out + 4) }); g.text(t, bx - 22, y - H0 / 2 - bh / 2 + 22, s, C.white, { w: 800, al: seg(u, 8, 11) * (1 - seg(u, out, out + 4)) }); }
};
/** the beam itself, a bright line across the picture at x (or y when flat) */
export const beam = (g: G, x: number, c: Col, al = 1) => { g.rect(x, 0, 150, 2000, 60, c, { al: 0.16 * al, blur: 90 }); g.rect(x, 0, 34, 2000, 17, c, { al: 0.5 * al, blur: 24 }); g.rect(x, 0, 7, 2000, 0, '#FFFFFF', { al }); };
export const shake = (f: number, at: number, amp: number): [number, number] => { const k = kick(f, at - 0.3, amp, 8); return [k * (rnd(at) > 0.5 ? 1 : -1), k * 1.2]; };
