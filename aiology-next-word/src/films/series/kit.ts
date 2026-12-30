// The series: paper posters cut to a voice. Every sheet belongs to one spoken line, every hit to a spoken word.
// The helpers below draw with the current compositor `g` at the current frame `u` of the current sheet. Run once with a
// stand-in for `g` (see cues), they also say what makes a sound and when, so the sound effects always sit on the picture.
import { cl, Col, G, H, inE, kick, lin, mix, outE, rnd, seg, smooth, spring, W, whip } from '../lie/engine';
export { cl, inE, kick, mix, outE, rnd, seg, smooth, spring, whip };
export type Timing = { end: number; lines: { at: number; end: number; words: (string | number)[][] }[] };
export type Pal = { paper: string; ink: string; spot: string; alt: string; white: string };
export type Turn = 'l' | 'r' | 'u' | 'd' | 'drop' | 'cut' | 'page' | 'none';
export type Sheet = { bg: string; turn?: Turn; dots?: [number, number, number, number, Col, number, number?, number?]; under?: () => void; bare?: boolean; draw: () => void };
export type Film = { name: string; title: string; pal: Pal; time: Timing; sheets: Sheet[]; pile: [string, number, number, number, number][]; assets: string[] };
export type Cue = { f: number; role: string; gain: number; pan: number; len?: number };
export const PI = Math.PI;
/** Everything to be read stays clear of what TikTok, Reels and Shorts lay over a video. Inside: x -520..520, y -835..890. */
export const SAFE = { k: 0.86, x: -30, y: -130 };
export let g: G, u = 0, P: Pal, len = 0, ground = '#FFFFFF'; let words: number[] = [], rec: Cue[] | null = null, base = 0, seen = 0;
/** the frame of this sheet on which its nth word is said */
export const w = (i: number) => words[Math.min(i, words.length - 1)];
export const sfx = (role: string, at: number, gain = 1, x = 0, len?: number) => { rec?.push({ f: base + at, role, gain, pan: cl(x / 900, -0.6, 0.6), len }); };
const lum = (c: string) => { const [r, b, d] = lin(c); return 0.2126 * r + 0.7152 * b + 0.0722 * d; };
/** ink or white, whichever reads better on this paper */
export const on = (c: string) => (lum(c) > 0.3 ? P.ink : P.white);
/** hand-placed: a new small offset every four frames, like paper moved between two photographs */
export const wig = (s: number, a: number) => (rnd(Math.floor(Math.round(u) / 4), s) - 0.5) * 2 * a;
export type Cut = { at?: number; rot?: number; dx?: number; dy?: number; r0?: number; s0?: number; z?: number; seed?: number; flash?: boolean; bob?: number; duo?: [Col, Col]; tint?: Col; sh?: number; al?: number; flip?: boolean; out?: number; ox?: number; oy?: number; or?: number; snd?: string | null; sway?: number; pop?: boolean };
/** A photograph that lands: travels in, overshoots a little, then stays alive. `out` throws it off again. */
export const cut = (name: string, x: number, y: number, h: number, o: Cut = {}, over?: () => void) => {
  const at = o.at ?? 1, v = u - at, sd = o.seed ?? name.length + Math.round(Math.abs(x) % 17); if (o.snd !== null && (at > 9 || o.snd)) sfx(o.snd ?? 'move', at, 0.8, x); if (o.out !== undefined && o.out > at) sfx('away', o.out, 0.7, x); if (v < -1) return;
  const e = outE(seg(v, -1, 9)), sp = spring(v + 1, 0.36, 0.42), q = o.out === undefined ? 0 : inE(seg(u, o.out - 2, o.out + 9)); if (q >= 1) return; const life = Math.sin((u + sd * 7) / 21) * (o.sway ?? 1.2);
  g.push(); g.move(x + (o.dx ?? 0) * (1 - e) + (o.ox ?? 0) * q + wig(sd, 1.6), y + (o.dy ?? 0) * (1 - e) + (o.oy ?? 0) * q + wig(sd + 9, 1.6) - (o.bob ?? 0) * Math.abs(Math.sin((u - at) / 5)), o.z ?? 40); g.rz((o.rot ?? 0) + (o.r0 ?? 8) * (1 - sp) + (o.or ?? 0) * q + wig(sd + 4, 0.35) + life); const k = o.pop ? sp : mix(o.s0 ?? 1.18, 1, sp); g.scale(o.flip ? -k : k, k);
  if (o.flash !== false && v < 12 && !o.pop) { const c = ground === P.spot ? P.ink : P.spot; g.pic(name, -16 - 26 * (1 - seg(v, 0, 12)), 8, h, { duo: [c, c], al: 1 - seg(v, 5, 12) }); }
  g.pic(name, 0, 0, h, { shadow: o.sh ?? 0.36, dx: o.flip ? -20 : 20, dy: 30, blur: h * 0.045, duo: o.duo, tint: o.tint, al: o.al }); if (over) { if (o.flip) g.scale(-1, 1); over(); } g.pop();
};
/** The one word everybody reads. Fits the width, slams on `at`, then breathes. */
export const giant = (t: string, y: number, c: Col, at: number, o: { size?: number; w?: number; max?: number; ghost?: Col; x?: number; snd?: string | null; rot?: number; out?: number; gain?: number } = {}) => {
  if (o.snd !== null) sfx(o.snd ?? 'slam', at, o.gain ?? 1); const v = u - at; if (v < -3) return; const wt = o.w ?? 900; let s = o.size ?? 400; s = Math.min(s, (s * (o.max ?? 990)) / g.width(t, s, wt)); const e = outE(seg(v, -3, 5)), k = kick(v, 1.7, 1, 9), q = o.out === undefined ? 0 : inE(seg(u, o.out - 2, o.out + 8)); if (q >= 1) return;
  if (o.ghost) for (let i = 1; i <= 3; i++) { const r = outE(seg(v, 3 + i * 2, 16 + i * 3)); if (r > 0) g.text(t, (o.x ?? 0) + g.width(t, s, wt) / 2, y - i * s * 0.62 * r, s, o.ghost, { w: wt, res: 420, stroke: 3, al: 0.34 - i * 0.08 }); }
  g.push(); g.move((o.x ?? 0) + wig(51, 0.8), y - s * 0.3 + q * 1500, 60); g.scale(mix(1.75, 1, e) + 0.03 * k + 0.012 * smooth(seg(v, 8, 70))); g.rz((1 - e) * -5 + k * 0.5 + (o.rot ?? 0) + q * 30); g.text(t, 0, s * 0.3, s, c, { w: wt, align: 'c', res: 420, al: seg(v, -3, -1) }); g.pop();
};
/** Words that rise one by one as they are spoken; `from` is the sheet's word the first of them is. */
export const say = (t: string, x: number, y: number, size: number, c: Col | ((i: number) => Col), from: number | ((i: number) => number), o: { w?: number; align?: 'r' | 'c'; max?: number } = {}) => g.line(t, x, y, size, c, (i) => { const at = typeof from === 'function' ? from(i) : w(from + i), q = outE(seg(u, at - 2, at + 7)); return q > 0 ? { dy: (1 - q) * size * 1.2, r: (1 - q) * 5 } : null; }, { w: o.w ?? 800, align: o.align ?? 'c', mask: true, max: o.max ?? 980 });
export type Ln = [string, number, number, number?];
/** A solid block of short lines, right edge at x (or left edge with `left`). Corner handles show for a moment, as in a layout program. */
export const block = (x: number, y: number, ls: Ln[], bg: string, o: { at?: number; rot?: number; pad?: number; min?: number; seed?: number; left?: boolean; fg?: Col; mid?: boolean; out?: number } = {}) => {
  const at = o.at ?? 4, v = u - at; if (at > 9) sfx('tick', at, 0.7, x); if (v < 0) return; const fg = o.fg ?? on(bg), pad = o.pad ?? 48, W0 = Math.max(o.min ?? 0, ...ls.map(([t, s, wt]) => g.width(t, s, wt))) + pad * 2, H0 = ls.reduce((a, [, s]) => a + s * 1.32, 0) + pad * 1.5, e = outE(seg(v, 0, 9)), sd = o.seed ?? 3 + ls.length, q0 = o.out === undefined ? 0 : inE(seg(u, o.out - 2, o.out + 8)); if (q0 >= 1) return;
  g.push(); g.move((o.mid ? x : o.left ? x + W0 / 2 : x - W0 / 2) + wig(sd, 1.1) + q0 * 1300, y + H0 / 2 + wig(sd + 1, 1.1), 50); g.rz((o.rot ?? 0) + (1 - spring(v, 0.36, 0.4)) * 7 + q0 * 20); g.rect(18, 24, W0 * e, H0, 4, '#0B0806', { al: 0.26 * e, blur: 34 }); g.rect((W0 * (1 - e)) / 2, 0, W0 * e, H0, 0, bg, { tear: 3 }); let yy = -H0 / 2 + pad * 0.75;
  ls.forEach(([t, s, wt, t0], i) => { const q = outE(t0 === undefined ? seg(v, 3 + i * 3, 13 + i * 3) : seg(u, t0 - 2, t0 + 7)); yy += s * 1.32; if (q > 0) g.text(t, W0 / 2 - pad, yy - s * 0.34 + (1 - q) * s * 1.3, s, fg, { w: wt, clip: [-W0, yy - s * 1.36, W0, yy + s * 0.12] }); });
  const h = seg(v, 5, 8) * (1 - seg(v, 24, 28)); if (h > 0) { g.rect(0, 0, W0 + 14, H0 + 14, 0, P.ink === fg ? fg : P.ink, { stroke: 3, al: h * 0.6 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.rect((a * (W0 + 14)) / 2, (b * (H0 + 14)) / 2, 20, 20, 0, P.white, { al: h }); g.rect((a * (W0 + 14)) / 2, (b * (H0 + 14)) / 2, 20, 20, 0, P.ink, { al: h, stroke: 3 }); } } g.pop();
};
/** A torn label. `tag` names it, `mark` (a frame) draws a highlighter over it. */
export const strip = (t: string, x: number, y: number, rot: number, at: number, o: { size?: number; max?: number; tag?: string; tagc?: string; seed?: number; tape?: boolean; from?: number; fy?: number; mark?: number; hi?: Col; bg?: string; w?: number; words?: number; snd?: string | null; out?: number } = {}) => {
  if (o.snd !== null) sfx(o.snd ?? 'strip', at, 0.9, o.from ? Math.sign(o.from) * 260 : 260); if (o.mark !== undefined) sfx('pen', o.mark, 0.8); const v = u - at; if (v < -1) return; const wt = o.w ?? 600, bg = o.bg ?? P.white; let s = o.size ?? 74; const mx = o.max ?? 900; s = Math.min(s, (s * mx) / g.width(t, s, wt)); const tw = g.width(t, s, wt), wd = tw + 84, h = s * 2.05, e = outE(seg(v, -1, 8)), sd = o.seed ?? Math.round(7 + t.length + Math.abs(y) % 13), q0 = o.out === undefined ? 0 : inE(seg(u, o.out - 2, o.out + 8)); if (q0 >= 1) return;
  g.push(); g.move(x + (1 - e) * (o.from ?? 1000) + q0 * 1400 + wig(sd, 1.2), y + (1 - e) * (o.fy ?? 0) + wig(sd + 2, 1.2), 70); g.rz(rot + (1 - spring(v, 0.38, 0.4)) * 9); g.rect(12, 20, wd, h, 4, '#0B0806', { al: 0.32, blur: 26 }); g.rect(0, 0, wd, h, 0, bg, { tear: 9 }); if (o.mark !== undefined) { const m = outE(seg(u, o.mark, o.mark + 11)); g.rect(tw / 2 - (tw * m) / 2 + 6, s * 0.1, (tw + 30) * m, s * 0.92, 6, o.hi ?? P.alt, { al: 0.55 }); }
  if (o.words !== undefined) g.line(t, 0, s * 0.33, s, on(bg), (i) => { const a = w(o.words! + i), q = outE(seg(u, a - 2, a + 6)); return q > 0 ? { dy: (1 - q) * s * 0.9, al: q } : null; }, { w: wt, align: 'c', max: mx, mask: true }); else g.text(t, 0, s * 0.33, s, on(bg), { w: wt, align: 'c' });
  if (o.tag) { const tg = o.tagc ?? P.spot, tq = g.width(o.tag, 42, 800) + 44; g.push(); g.move(wd / 2 - tq / 2 - 26, -h / 2 - 16); g.rz(-2); g.rect(0, 0, tq, 66, 0, tg, { tear: 3 }); g.text(o.tag, 0, 15, 42, on(tg), { w: 800, align: 'c' }); g.pop(); }
  if (o.tape) tape(-wd / 2 + 34, -h / 2 + 6, -38); g.pop();
};
export const tape = (x: number, y: number, rot: number, l = 150) => { g.push(); g.move(x, y); g.rz(rot); g.rect(0, 0, l, 46, 0, '#D9C79B', { al: 0.82, tear: 5 }); g.pop(); };
export const line = (x0: number, y0: number, x1: number, y1: number, th: number, c: Col, p = 1, al = 1, r = 0) => { if (p <= 0) return; const l = Math.hypot(x1 - x0, y1 - y0); g.push(); g.move(x0, y0); g.rz((Math.atan2(y1 - y0, x1 - x0) * 180) / PI); g.rect((l * p) / 2, 0, l * p, th, r, c, { al }); g.pop(); };
/** a marker stroke, on `at` */
export const stroke = (x0: number, y0: number, x1: number, y1: number, c: Col, at: number, th = 24, d = 7) => { sfx('pen', at, 0.8, x0); line(x0, y0, x1, y1, th, c, outE(seg(u, at - 1, at + d)), 1, th / 2); };
/** a marker ring round something */
export const loop = (x: number, y: number, rx: number, ry: number, c: Col, at: number, th = 13, rot = -6) => { sfx('pen', at, 1, x); const p = smooth(seg(u, at - 1, at + 11)); if (p <= 0) return; g.push(); g.move(x, y, 80); g.rz(rot + wig(71, 0.4)); g.scale(1, ry / rx); g.ring(0, 0, rx, th, -2.1, -2.1 + p * PI * 2, c); if (p > 0.6) { g.rz(9); g.ring(0, 0, rx * 1.05, th * 0.8, -2.1, -2.1 + seg(p, 0.6, 1) * PI * 1.1, c); } g.pop(); };
/** a numbered sticker */
export const digit = (n: number | string, x: number, y: number, bg: string, at: number, k = 1) => { sfx('stamp', at, 0.9, x); const s = spring(u - at + 1, 0.42, 0.45); if (s <= 0) return; const fg = on(bg); g.push(); g.move(x + wig(31, 1), y + wig(32, 1), 90); g.scale(s * k); g.rz(-10 + (1 - s) * 60); g.circle(8, 14, 118, '#0B0806', 0.25); g.circle(0, 0, 118, bg); g.ring(0, 0, 100, 5, -PI, PI, fg, 0.9); g.text(String(n), 0, 56, 160, fg, { w: 900, align: 'c' }); g.pop(); };
/** a rubber stamp */
export const stamp = (t: string, x: number, y: number, rot: number, c: Col, at: number, size = 150, o: { bg?: string; snd?: string } = {}) => { sfx(o.snd ?? 'thump', at, 1, x); const v = u - at; if (v < -3) return; const e = outE(seg(v, -3, 3)), wd = g.width(t, size, 900) + size * 0.7, h = size * 1.62; g.push(); g.move(x, y, 100); g.rz(rot + kick(v, 0.7, 2, 8)); g.scale(mix(2.3, 1, e)); g.al = seg(v, -3, 0); if (o.bg) { g.rect(14, 20, wd, h, 26, '#0B0806', { al: 0.3, blur: 30 }); g.rect(0, 0, wd, h, 26, o.bg, { tear: 2 }); } g.rect(0, 0, wd - 14, h - 14, 22, c, { stroke: 13, tear: 5 }); g.text(t, 0, size * 0.34, size, c, { w: 900, align: 'c', res: 420 }); g.al = 1; g.pop(); };
/** short lines flying out of a hit */
export const burst = (x: number, y: number, r: number, c: Col, at: number, n = 14, th = 14) => { const q = outE(seg(u, at, at + 13)); if (u < at || q >= 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + 0.2, k = 0.8 + 0.4 * rnd(i, n); line(x + Math.cos(a) * r * (0.35 + 0.75 * q), y + Math.sin(a) * r * (0.35 + 0.75 * q), x + Math.cos(a) * r * (0.5 + 1.1 * q * k), y + Math.sin(a) * r * (0.5 + 1.1 * q * k), th * (1 - q) + 1, c); } };
/** the size at which a line is no wider than `max` */
export const fit = (t: string, size: number, max: number, wt = 800) => Math.min(size, (size * max) / g.width(t, size, wt));
/** cut-paper rays round a point; the ones that point at the words below stay short */
export const rays = (x: number, y: number, c: (string | null)[], at: number, r0 = 330, n = 20, spin = 0.05) => { const e = outE(seg(u, at, at + 14)); if (e <= 0) return; for (let i = 0; i < n; i++) { const col = c[i % c.length]; if (!col) continue; g.push(); g.move(x, y); const a = (i / n) * 360 + u * spin; g.rz(a); const l = 1500 * e * (0.8 + 0.2 * rnd(i, 4)) * mix(1, 0.1, smooth(seg(Math.sin((a * PI) / 180), 0.34, 0.6))); g.rect(r0 + l / 2, 0, l, 16 + 18 * rnd(i, 7), 0, col, { al: e }); g.pop(); } };
/** a sheet of paper with a shadow, `each` draws on it from its middle */
export const card = (x: number, y: number, cw: number, ch: number, rot: number, at: number, o: { bg?: string; from?: [number, number]; r0?: number; out?: number; ox?: number; oy?: number; or?: number; tear?: number; snd?: string | null; k?: number; z?: number } = {}, each?: () => void) => {
  if (o.snd !== null && (at > 9 || o.snd)) sfx(o.snd ?? 'paper', at, 0.8, x); if (o.out !== undefined && o.out > at && o.out < 900) sfx('away', o.out, 0.5, x); const v = u - at; if (v < -1) return; const e = outE(seg(v, -1, 9)), sp = spring(v + 1, 0.36, 0.4), q = o.out === undefined ? 0 : inE(seg(u, o.out - 1, o.out + 11)); if (q >= 1) return; const [fx, fy] = o.from ?? [0, 1500], sd = Math.round(Math.abs(x * 3 + y)) % 50;
  g.push(); g.move(x + fx * (1 - e) + (o.ox ?? 0) * q + wig(sd, 1.1), y + fy * (1 - e) + (o.oy ?? 0) * q + wig(sd + 1, 1.1), o.z ?? 45); g.rz(rot + (o.r0 ?? 12) * (1 - sp) + (o.or ?? 0) * q); if (o.k) g.scale(o.k); g.rect(16, 24, cw, ch, 6, '#0B0806', { al: 0.32, blur: 44 }); if (o.tear) g.rect(0, 0, cw, ch, 0, o.bg ?? P.white, { tear: o.tear }); else g.rect(0, 0, cw, ch, 5, o.bg ?? P.white); each?.(); g.pop();
};
/** a hand holding a telephone: `screen` draws on its glass, w x h, from the middle */
export const cell = (x: number, y: number, h: number, at: number, screen: (sw: number, sh: number) => void, o: { rot?: number; dx?: number; dy?: number; shake?: number; bg?: string } = {}) => {
  const k = h / 1700, v = u - at; if (v < -1) return; const e = outE(seg(v, -1, 9)), sp = spring(v + 1, 0.36, 0.42), sw = 503.4 * k, sh = 1080.7 * k; g.push(); g.move(x + (o.dx ?? 0) * (1 - e) + wig(5, 1.2), y + (o.dy ?? 1600) * (1 - e), 60); g.rz((o.rot ?? -30) + (1 - sp) * 16 + wig(6, 0.25) + (o.shake ?? 0)); g.scale(mix(1.15, 1, sp));
  g.pic('cell', 0, 0, h, { shadow: 0.42, al: 0, blur: 60 }); g.push(); g.move((1041.5 - 779.5) * k, (588.5 - 850) * k); g.rz(34.75); g.rect(0, 0, sw + 8, sh + 8, 60 * k * 1.2, o.bg ?? P.white); screen(sw, sh); g.pop(); g.pic('cell', 0, 0, h); g.pop();
};
/** a voice as paper bars; `amp` moves them */
export const wave = (x: number, y: number, wd: number, h: number, n: number, c: Col | ((i: number) => Col), at: number, o: { live?: boolean; upto?: number; seed?: number; th?: number } = {}) => { for (let i = 0; i < n; i++) { const e = spring(u - at - i * 0.5, 0.45, 0.3); if (e <= 0) continue; const k = 0.18 + 0.82 * Math.abs(Math.sin(i * 0.9 + (o.seed ?? 0)) * Math.sin(i * 0.37 + 1 + (o.seed ?? 0))), m = o.live === false ? 1 : 0.65 + 0.5 * rnd(i, Math.floor(u / 3)); g.rect(x - wd / 2 + (i + 0.5) * (wd / n), y, (wd / n) * (o.th ?? 0.58), Math.max(10, h * k * m * e), 0, typeof c === 'function' ? c(i) : c); } };
/** corner brackets of a viewfinder; closes in on `at` */
export const finder = (x: number, y: number, fw: number, fh: number, c: Col, at: number, th = 12, l = 90) => { const e = outE(seg(u, at, at + 9)); if (e <= 0) return; const k = mix(1.25, 1, e), a = (fw / 2) * k, b = (fh / 2) * k; for (const s of [-1, 1]) for (const t of [-1, 1]) { g.rect(x + s * (a - l / 2 + th / 2), y + t * b, l, th, 0, c, { al: e }); g.rect(x + s * a, y + t * (b - l / 2 + th / 2), th, l, 0, c, { al: e }); } };
/** the flash of a camera at (x,y) */
export const flash = (x: number, y: number, at: number, k = 1) => { sfx('shutter', at, 1, x); const v = u - at; if (v < 0) return; const f = Math.exp(-v / 2.2); if (f < 0.01) return; for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.26; line(x + Math.cos(a) * 130, y + Math.sin(a) * 130, x + Math.cos(a) * (260 + 500 * f), y + Math.sin(a) * (260 + 500 * f), 30 * f, P.white); } g.circle(x, y, 300 * f * k, P.white, f); g.rect(0, 0, 2200, 3400, 0, P.white, { al: 0.85 * f * k }); };
export const cross = (x: number, y: number, c: Col, a: number) => { g.ring(x, y, 13, 3, -PI, PI, c, a); g.rect(x, y, 48, 3, 0, c, { al: a }); g.rect(x, y, 3, 48, 0, c, { al: a }); };

// ---------------------------------------------------------------- the film
let F: Film, AT: number[] = [], CUES: Cue[] = [], END = 0;
const FROM: Record<string, [number, number, number]> = { l: [-1, 0, -3], r: [1, 0, 3], u: [0, -1, 0], d: [0, 1, 0] };
const use = (i: number, f: number) => { const S = F.sheets[i], L = F.time.lines[i], a = AT[i]; len = (AT[i + 1] ?? END) - a; words = L.words.map((q) => Math.max(i ? 5 : 3, Math.round((q[1] as number) * 30) - a)); u = f - a; base = a; ground = S.bg; };
/** everything in the film that makes a sound, found by drawing its last frame of every sheet for nobody */
export const cues = () => { if (CUES.length || !F) return CUES; const keep = g, out: Cue[] = [], nobody = new Proxy({}, { get: (_, k) => (k === 'width' ? (t: string, s: number) => t.length * s * 0.5 : k === 's' ? 1 : () => 0), set: () => true }) as G; g = nobody; F.sheets.forEach((S, i) => { rec = []; use(i, 0); u = len + 400; if (i) sfx('turn-' + (S.turn ?? 'l'), 0); if (i === F.sheets.length - 1) { outro(); } else S.draw(); out.push(...rec); }); rec = null; g = keep; CUES = out.sort((a, b) => a.f - b.f); return CUES; };
export const film = (x: Film) => { F = x; P = x.pal; END = x.time.end; if (x.sheets.length !== x.time.lines.length) throw new Error(`${x.name}: ${x.sheets.length} sheets for ${x.time.lines.length} lines`); AT = x.time.lines.map((l, i) => (i ? Math.round(l.at * 30) - 4 : 0)); CUES = []; return x; };
const foot = (i: number, c: Col) => { const n = i + 1, v = i ? u : u + 9, a = seg(v, 4, 10) * 0.75; line(486, 716, -486, 716, 3, c, outE(seg(v, 8, 26)), a); g.text(F.title, 486, 778, 44, c, { w: 800, al: a }); g.text(`${n} / ${F.sheets.length}`, -486, 778, 40, c, { w: 500, align: 'l', al: a }); cross(-462, 868, c, a); for (let j = 0; j < 14; j++) g.rect(300 + j * 13, 868, 3 + 6 * Math.round(rnd(j, n)), 42, 0, c, { al: a }); };
/** printer's marks: they make a sheet a sheet */
const marks = (i: number, c: Col) => { const v = i ? u : u + 9, a = seg(v, 4, 10) * 0.75; cross(474, -800, c, a); g.text('AIOLOGY', -470, -790, 34, c, { w: 800, align: 'l', al: a }); g.text(String(i + 1).padStart(2, '0'), -470, -744, 34, c, { w: 400, align: 'l', al: a }); line(-290, -802, 440, -802, 3, c, outE(seg(v, 5, 22)), a); };
/** the mark: everything from the film lands around it */
const outro = () => {
  const a0 = w(0), t0 = w(3); sfx('logo', a0 + 2, 1); sfx('sign', t0, 1); F.pile.forEach(([n, x, y0, h, r], i) => { const y = Math.abs(y0) > 500 ? y0 : y0 >= 0 ? Math.max(y0, 170 + h / 2) : Math.min(y0, -260 - h / 2), a = Math.atan2(y, x), at = -3 + i * 1.3; cut(n, x, y, h, { at, dx: Math.cos(a) * 1300, dy: Math.sin(a) * 1300, r0: i % 2 ? 40 : -40, rot: r, z: 20 + i * 4, sh: 0.24, seed: 40 + i, snd: null }); });
  g.push(); g.move(-30, -50); g.scale(0.9); g.font = 'CairoV'; const S = 226, wd = g.width('AIOLOGY', S, 1000), v = u - a0 - 2, e = outE(seg(v, -3, 5)), k = kick(v, 1.7, 1, 9); if (v > -3) { g.push(); g.move(0, -40); g.scale(mix(1.7, 1, e) + 0.03 * k); g.text('AIOLOGY', 0, 70, S, P.ink, { w: 1000, align: 'c', res: 640, al: seg(v, -3, -1) }); g.pop(); line(wd / 2, 78, -wd / 2, 78, 12, P.spot, outE(seg(u, t0 - 10, t0 + 6))); }
  if (u > t0 - 4) say('الذكاء الاصطناعي ببساطة', 0, 190, 76, P.ink, 3, { w: 700 }); if (F.assets.some((n) => /ai\d?$|^ai/.test(n))) g.text('3D models: Quickhatch_art + SeanNicolas, CC BY 4.0, edited', 0, 262, 27, P.ink, { w: 500, align: 'c', al: 0.62 * seg(u, t0, t0 + 8) }); g.font = 'AlexV'; g.pop();
};
const body = (i: number, z: number) => { const S = F.sheets[i], last = i === F.sheets.length - 1; if (last) { g.rect(0, 0, W * 1.5, H * 1.4, 0, '#FFFFFF'); g.scale(z); outro(); return; } g.lay(g.bake('ground ' + F.name + i, 1520, 2480, 1.25 * g.s, () => { g.paper(S.bg, i + 1, -760, -1240, 1520, 2480, { k: S.bg === P.ink ? 0.9 : 0.3 }); if (S.dots) g.dots(...S.dots); S.under?.(); }), 1520, 2480); if (!S.bare) foot(i, on(S.bg)); g.push(); g.move(SAFE.x, SAFE.y); g.scale(SAFE.k * z); if (!S.bare) marks(i, on(S.bg)); S.draw(); g.pop(); if (S.bare) foot(i, on(S.bg)); };
/** One poster on its own sheet: it comes over the last one, everything on it moves with it. */
const sheet = (f: number, i: number, gone?: { t: Turn; q: number }) => {
  use(i, f); const t = F.sheets[i].turn ?? 'l', e = i ? whip(seg(u, -5, 5), 2.1) : 1, z = 1 + 0.05 * smooth(cl(u / len)); if (gone) { // the old sheet leaves
    if (gone.t === 'page') { g.push(); g.move(-W / 2 - 40, 0); g.ry(gone.q * 96); g.move(W / 2 + 40, 0); body(i, z); g.rect(0, 0, W + 60, H + 60, 0, '#000000', { al: 0.35 * gone.q }); g.pop(); return; }
    if (gone.t === 'cut') { const a = -0.42, n = [Math.sin(-a), Math.cos(-a)]; for (const s of [-1, 1]) { const d = gone.q * 1250; g.mask = { x: s * n[0] * (1500 + d), y: s * n[1] * (1500 + d), w: 4400, h: 3000, r: 0, a }; g.push(); g.move(s * n[0] * d, s * n[1] * d); g.rz(0); body(i, z); g.pop(); } g.mask = null; return; }
    body(i, z); return; }
  if (e <= 0 && t !== 'cut' && t !== 'page') return; g.push(); if (t === 'drop') { g.scale(mix(2.4, 1, e)); g.rz(-14 * (1 - e)); g.move(0, -700 * (1 - e)); } else if (t in FROM) { const [sx, sy, sr] = FROM[t]; g.move(sx * (1 - e) * (W + 160), sy * (1 - e) * (H + 200)); g.rz(sr * (1 - e)); } if (e < 1 && t !== 'cut' && t !== 'page') g.rect(0, 0, W + 60, H + 60, 0, '#000000', { al: 0.5, blur: 110 }); body(i, z); g.pop();
};
const at = (f: number) => { let i = AT.length - 1; while (i && f < AT[i]) i--; return i; };
const instant = (f: number) => {
  const i = at(f + 5), v = f - AT[i], hits = cues(); g.font = 'AlexV'; let h = 0; for (const c of hits) if (c.f > f - 20 && c.f <= f + 1) h += kick(f, c.f - 0.3, c.role === 'slam' || c.role === 'logo' ? 1 : c.role === 'thump' || c.role === 'boom' ? 0.8 : c.role === 'stamp' ? 0.25 : c.role === 'turn-drop' ? 0.7 : 0, 8);
  const s = i % 2 ? 1 : -1; g.cam(h * 9 * s, h * 13, 1 + 0.075 * (1 - outE(seg(f, -1, 13))) + 0.014 * h, h * 0.45 * s); const t = F.sheets[i].turn ?? 'l'; seen = i;
  if (i > 0 && v < 6) { if (t === 'cut' || t === 'page') { sheet(f, i); sheet(f, i - 1, { t, q: whip(seg(v, -5, 6), 1.9) }); } else { sheet(f, i - 1, { t: 'none', q: 0 }); sheet(f, i); } } else sheet(f, i);
};
/** many instants where something flies, few where the sheet only breathes */
const samples = (f: number) => { const v = f - AT[at(f + 5)]; if (v < 9) return 20; for (const c of cues()) if (f >= c.f - 4 && f <= c.f + 5 && !/tick|pen/.test(c.role)) return 16; return 8; };
const hal = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const held = new Map<string, HTMLImageElement>(); let G0: G | null = null;
export const give = (n: string, im: HTMLImageElement) => { held.set(n, im); G0?.give(n, im, n === 'paper'); };
/** One frame of whichever film was handed to `film` last. */
export const frame = (out: CanvasRenderingContext2D, f: number, n = 0, k = 1) => {
  if (!G0) { G0 = new G(document.createElement('canvas'), k); held.forEach((im, q) => G0!.give(q, im, q === 'paper')); } g = G0; const N = n || samples(f); g.begin(); for (let i = 0; i < N; i++) { g.open(hal(i + 1, 2) - 0.5, hal(i + 1, 3) - 0.5, 0, 0); instant(Math.min(END - 1, Math.max(0, f + 0.5 * ((i + 0.5) / N - 0.5)))); g.close(1 / N); }
  let q = 0; for (const c of cues()) if (c.role === 'slam') q = Math.max(q, Math.abs(kick(f, c.f, 1, 7))); g.end({ ca: 0.02 * q, warp: 0, grain: 0.05 }, Math.floor(f / 2) + 0.31 * rnd(f)); out.drawImage(g.k, 0, 0, W, H);
};
void seen;
