import { cl, Col, G, H, inE, kick, mix, outE, rnd, seg, smooth, spring, W, whip } from '../lie/engine';
import { AT, B } from './time';
export const C = { paper: '#EFE4CB', ink: '#12100E', red: '#DF2718', white: '#FCF9F1', grey: '#8C8473' };
const PI = Math.PI;
/** hand-placed: a new small offset every four frames, like paper moved between two photographs */
const wig = (f: number, s: number, a: number) => (rnd(Math.floor(Math.round(f) / 4), s) - 0.5) * 2 * a;
type Cut = { rot?: number; at?: number; dx?: number; dy?: number; r0?: number; s0?: number; z?: number; seed?: number; red?: boolean; beat?: number; duo?: [Col, Col]; tint?: Col; sh?: number; al?: number };
/** A photograph that lands: travels in, overshoots a little, then stays alive. */
const cut = (g: G, u: number, name: string, x: number, y: number, h: number, o: Cut = {}, over?: (k: number) => void) => {
  const at = o.at ?? 1, v = u - at; if (v < -1) return; const e = outE(seg(v, -1, 9)), sp = spring(v + 1, 0.36, 0.42), sd = o.seed ?? name.length, bt = o.beat === undefined ? 0 : u < o.beat - 0.3 ? 0 : Math.exp(-((u - o.beat + 0.3) % B) / 3.2);
  g.push(); g.move(x + (o.dx ?? 0) * (1 - e) + wig(u, sd, 1.6), y + (o.dy ?? 0) * (1 - e) + wig(u, sd + 9, 1.6), (o.z ?? 40) * 1); g.rz((o.rot ?? 0) + (o.r0 ?? 8) * (1 - sp) + wig(u, sd + 4, 0.35)); g.scale(mix(o.s0 ?? 1.18, 1, sp) * (1 + 0.035 * bt));
  if (o.red !== false && v < 12) g.pic(name, -16 - 26 * (1 - seg(v, 0, 12)), 8, h, { duo: [C.red, C.red], al: 1 - seg(v, 5, 12) });
  g.pic(name, 0, 0, h, { shadow: o.sh ?? 0.34, dx: 20, dy: 30, blur: h * 0.045, duo: o.duo, tint: o.tint, al: o.al }); over?.(1); g.pop();
};
/** The one word everybody reads. Fits the width, slams, then breathes. */
const giant = (g: G, u: number, t: string, y: number, c: Col, o: { at?: number; size?: number; w?: number; max?: number; ghost?: Col; x?: number } = {}) => {
  const at = o.at ?? 7, v = u - at; if (v < -3) return; const w = o.w ?? 900; let s = o.size ?? 330; s = Math.min(s, (s * (o.max ?? 950)) / g.width(t, s, w)); const e = outE(seg(v, -3, 5)), k = kick(v, 1.7, 1, 9);
  if (o.ghost) for (let i = 1; i <= 3; i++) { const q = outE(seg(v, 3 + i * 2, 16 + i * 3)); if (q > 0) g.text(t, (o.x ?? 0) + g.width(t, s, w) / 2, y - i * s * 0.62 * q, s, o.ghost, { w, res: 420, stroke: 3, al: 0.34 - i * 0.08 }); }
  g.push(); g.move(o.x ?? 0, y - s * 0.3); g.scale(mix(1.75, 1, e) + 0.03 * k); g.rz((1 - e) * -5 + k * 0.5); g.text(t, 0, s * 0.3, s, c, { w, align: 'c', res: 420, al: seg(v, -3, -1) }); g.pop();
};
type Ln = [string, number, number];
/** A solid block with two short lines, right edge at x. Corner handles show for a moment, as in a layout program. */
const block = (g: G, u: number, x: number, y: number, ls: Ln[], bg: Col, fg: Col, o: { at?: number; rot?: number; pad?: number; min?: number; seed?: number } = {}) => {
  const at = o.at ?? 4, v = u - at; if (v < 0) return; const pad = o.pad ?? 52, W0 = Math.max(o.min ?? 0, ...ls.map(([t, s, w]) => g.width(t, s, w))) + pad * 2, H0 = ls.reduce((a, [, s]) => a + s * 1.32, 0) + pad * 1.5, e = outE(seg(v, 0, 9)), sd = o.seed ?? 3;
  g.push(); g.move(x - W0 / 2 + wig(u, sd, 1.1), y + H0 / 2 + wig(u, sd + 1, 1.1), 20); g.rz((o.rot ?? 0) + (1 - spring(v, 0.36, 0.4)) * 7); g.rect(18, 24, W0 * e, H0, 4, '#0B0806', { al: 0.26 * e, blur: 34 }); g.rect((W0 * (1 - e)) / 2, 0, W0 * e, H0, 0, bg, { tear: 3 }); let yy = -H0 / 2 + pad * 0.75;
  ls.forEach(([t, s, w], i) => { const q = outE(seg(v, 3 + i * 3, 13 + i * 3)); yy += s * 1.32; if (q > 0) g.text(t, W0 / 2 - pad, yy - s * 0.34 + (1 - q) * s * 1.3, s, fg, { w, clip: [-W0, yy - s * 1.36, W0, yy + s * 0.12] }); });
  const h = seg(v, 5, 8) * (1 - seg(v, 24, 28)); if (h > 0) { g.rect(0, 0, W0 + 14, H0 + 14, 0, fg === C.white ? C.ink : fg, { stroke: 3, al: h * 0.6 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.rect((a * (W0 + 14)) / 2, (b * (H0 + 14)) / 2, 20, 20, 0, C.white, { al: h }); g.rect((a * (W0 + 14)) / 2, (b * (H0 + 14)) / 2, 20, 20, 0, C.ink, { al: h, stroke: 3 }); } } g.pop(); return { w: W0, h: H0 };
};
/** A torn label with the words to say to the AI. */
export const strip = (g: G, u: number, t: string, x: number, y: number, rot: number, o: { at?: number; size?: number; max?: number; tag?: string; seed?: number; tape?: boolean; from?: number; mark?: number } = {}) => {
  const at = o.at ?? 30, v = u - at; if (v < -1) return; let s = o.size ?? 62; const mx = o.max ?? 900; s = Math.min(s, (s * mx) / g.width(t, s, 600)); const w = g.width(t, s, 600) + 84, h = s * 2.05, e = outE(seg(v, -1, 8)), sd = o.seed ?? 7;
  g.push(); g.move(x + (1 - e) * (o.from ?? 900) + wig(u, sd, 1.2), y + wig(u, sd + 2, 1.2), 60); g.rz(rot + (1 - spring(v, 0.38, 0.4)) * 9); g.rect(12, 20, w, h, 4, '#0B0806', { al: 0.32, blur: 26 }); g.rect(0, 0, w, h, 0, C.white, { tear: 9 }); if (o.mark) { const m = o.mark, tw = g.width(t, s, 600); g.rect(tw / 2 - (tw * m) / 2, s * 0.12, tw * m + 20, s * 0.86, 6, '#F6B9A9', { al: 0.95 }); }
  g.text(t, 0, s * 0.33, s, C.ink, { w: 600, align: 'c' }); if (o.tag) { const tw = g.width(o.tag, 40, 800) + 44; g.push(); g.move(w / 2 - tw / 2 - 26, -h / 2 - 16); g.rz(-2); g.rect(0, 0, tw, 62, 0, C.red, { tear: 3 }); g.text(o.tag, 0, 14, 40, C.white, { w: 800, align: 'c' }); g.pop(); }
  if (o.tape !== false) { g.push(); g.move(-w / 2 + 34, -h / 2 + 6); g.rz(-38); g.rect(0, 0, 150, 46, 0, '#D9C79B', { al: 0.82, tear: 5 }); g.pop(); } g.pop();
};
const line = (g: G, x0: number, y0: number, x1: number, y1: number, th: number, c: Col, p = 1, al = 1) => { if (p <= 0) return; const l = Math.hypot(x1 - x0, y1 - y0); g.push(); g.move(x0, y0); g.rz((Math.atan2(y1 - y0, x1 - x0) * 180) / PI); g.rect((l * p) / 2, 0, l * p, th, 0, c, { al }); g.pop(); };
/** Everything to be read stays clear of what TikTok, Reels and Shorts lay over a video: 108 px at the top, 320 at the bottom, 60 left, 120 right. */
export const SAFE = { k: 0.86, x: -30, y: -130 };
const cross = (g: G, x: number, y: number, c: Col, a: number) => { g.ring(x, y, 13, 3, -PI, PI, c, a); g.rect(x, y, 48, 3, 0, c, { al: a }); g.rect(x, y, 3, 48, 0, c, { al: a }); };
/** the foot of the page, under the app's caption: nothing here is needed to follow the film */
const foot = (g: G, u: number, n: number, c: Col) => { const a = seg(u, 4, 10) * 0.75; line(g, 486, 716, -486, 716, 3, c, outE(seg(u, 8, 26)), a); g.text('اسأل صح', 486, 778, 44, c, { w: 800, al: a }); g.text(`${n} / 12`, -486, 778, 40, c, { w: 500, align: 'l', al: a }); cross(g, -462, 868, c, a); for (let i = 0; i < 14; i++) g.rect(300 + i * 13, 868, 3 + 6 * Math.round(rnd(i, n)), 42, 0, c, { al: a }); };
/** printer's marks: they make a sheet a sheet */
const marks = (g: G, u: number, n: number, c: Col) => { const a = seg(u, 4, 10) * 0.75; cross(g, 474, -800, c, a); g.text('AIOLOGY', -470, -790, 34, c, { w: 800, align: 'l', al: a }); g.text(String(n).padStart(2, '0'), -470, -744, 34, c, { w: 400, align: 'l', al: a }); line(g, -290, -802, 440, -802, 3, c, outE(seg(u, 5, 22)), a); };
const digit = (g: G, u: number, n: number, x: number, y: number, bg: Col, fg: Col) => { const s = spring(u - 9, 0.4, 0.45); if (s <= 0) return; g.push(); g.move(x + wig(u, 31, 1), y + wig(u, 32, 1), 30); g.scale(s); g.rz(-10 + (1 - s) * 60); g.circle(8, 14, 118, '#0B0806', 0.25); g.circle(0, 0, 118, bg); g.ring(0, 0, 100, 5, -PI, PI, fg, 0.9); g.text(String(n), 0, 56, 160, fg, { w: 900, align: 'c' }); g.pop(); };

type Poster = { bg: Col; from: [number, number, number]; dots?: [number, number, number, number, Col, number, number?, number?]; draw: (g: G, u: number) => void };
export const POSTERS: Poster[] = [
  { bg: C.paper, from: [0, 0, 0], dots: [-420, 520, 900, 34, C.red, 0.9, 1, 1], draw: (g, u) => { // a bad answer, thrown away
    marks(g, u + 8, 1, C.ink); giant(g, u, 'وحشة؟', 610, C.ink, { at: -9, size: 400 });
    const b = kick(u, 44.7, 1, 12); cut(g, u + 7, 'ball', -90, -30 + b * -30, 690, { dy: -1500, r0: -70, s0: 1.3, rot: 6 + b * 9, at: 1, z: 80, beat: 22 });
    block(g, u + 34, 474, -680, [['إجابة', 92, 300], ['الـ AI', 170, 900]], C.ink, C.white, { at: 4 }); const m = (i: number) => outE(seg(u, 45 + i * 5, 53 + i * 5)); line(g, 430, 700, -430, 676, 26, C.red, m(0)); line(g, -400, 742, 380, 730, 22, C.red, m(1));
  } },
  { bg: C.red, from: [0, 1, 0], dots: [480, -640, 900, 34, C.ink, 0.85], draw: (g, u) => { // the question was short of something
    marks(g, u, 2, C.white); giant(g, u, 'ناقص.', 640, C.white, { size: 420 }); const r = (q: number) => (u > 29.7 ? Math.sin(u * 2.7) * 3.2 * Math.exp(-((u - 29.7) % 30) / 9) * q : 0);
    for (let i = 0; i < 4; i++) { const a = seg((u - 30 - i * 3) % 30, 0, 16); if (u > 30 + i * 3 && a < 1) for (const s of [-1, 1]) g.ring(-30, -60, 480 + i * 60, 14, s < 0 ? PI - 0.42 : -0.42, s < 0 ? PI + 0.42 : 0.42, C.white, 1 - a); }
    cut(g, u, 'phone', -30, 10, 760, { dx: -1300, r0: 18, rot: -5 + r(1), z: 70, duo: undefined, sh: 0.45 }); block(g, u, 474, -690, [['غالبًا', 92, 300], ['السؤال', 160, 900]], C.ink, C.white);
  } },
  { bg: C.ink, from: [0, -1, 0], dots: [0, -120, 760, 30, C.red, 0.95, 1, 0.85], draw: (g, u) => { // it cannot read your mind
    marks(g, u, 3, C.paper); cut(g, u, 'bust', 40, 20, 1180, { dy: 1500, r0: -12, rot: -3, z: 60, sh: 0.6 });
    const p = whip(seg(u, 29, 36), 2), k = kick(u, 34.7, 1, 8); if (p > 0) { g.push(); g.move(-100 + k * 10, 52, 80); g.rz(-7 + k * 2); g.rect(16, 20, 760 * p, 150, 0, '#000000', { al: 0.4, blur: 30 }); g.rect(-(760 * (1 - p)) / 2, 0, 760 * p, 150, 0, C.red, { tear: 5 }); g.pop(); }
    giant(g, u, 'أفكارك.', 690, C.paper, { size: 380 }); block(g, u, 474, -700, [['هو مش', 92, 300], ['بيقرا', 160, 900]], C.paper, C.ink);
  } },
  { bg: C.paper, from: [-1, 0, -4], dots: [500, 640, 820, 34, C.ink, 0.22], draw: (g, u) => { // four things to say
    marks(g, u, 4, C.ink); const X = -126, Y = 190, h = 1010, k = h / 1700; const tips: [number, number][] = [[716, 99], [496, 5], [262, 42], [38, 247]];
    cut(g, u, 'hand', X, Y, h, { dy: 1500, r0: 10, rot: 4, z: 60 }, () => tips.forEach(([x, y], i) => { const s = spring(u - 15 - i * 7.5, 0.5, 0.5); if (s <= 0) return; g.push(); g.move((x - 541) * k, (y - 850) * k - 34, 30); g.scale(s); g.rz(-4); g.circle(6, 12, 76, '#0B0806', 0.28); g.circle(0, 0, 76, C.red); g.text(String(i + 1), 0, 38, 108, C.white, { w: 900, align: 'c' }); g.pop(); }));
    giant(g, u, '4 حاجات', 700, C.red, { size: 340 }); block(g, u, 474, -770, [['قبل ما', 92, 300], ['تسأل', 160, 900]], C.ink, C.white);
  } },
  { bg: C.red, from: [1, 0, 3], dots: [-460, -560, 860, 34, C.ink, 0.9], draw: (g, u) => { // 1 the role
    marks(g, u, 5, C.white); g.push(); g.scale(-1, 1); cut(g, u, 'chess', 40, -90, 1060, { dy: -1500, r0: -16, rot: 3, z: 60, sh: 0.42, beat: 30 }); g.pop(); giant(g, u, 'الدور', 690, C.white, { size: 420 });
    block(g, u, 474, -760, [['قوله يبقى', 84, 300], ['مين', 170, 900]], C.ink, C.white, { min: 330 }); digit(g, u, 1, 392, -250, C.white, C.red); strip(g, u, 'إنت خبير ميزانية بيت.', -20, 350, -3, { at: 30, size: 78 });
  } },
  { bg: C.paper, from: [0, 1, 0], draw: (g, u) => { // 2 the goal
    marks(g, u, 6, C.ink); const k = kick(u, 30.7, 1, 10); cut(g, u, 'board', -130 + k * 14, -190 + k * 10, 1060, { dx: -1500, r0: -90, s0: 1.1, z: 40, sh: 0.4 }); { const e = seg(u, 24, 31), q = e * e; if (u > 23) { g.push(); g.move(mix(-1100, -130 + k * 14, q), mix(-1100, -190 + k * 10, q), 80); g.rz(k * 7); g.scale(-mix(1.9, 1, q), mix(1.9, 1, q)); const h = 500; g.pic('dart', (663 / 2 - 6) * (h / 753), (-753 / 2 + 6) * (h / 753), h, { shadow: 0.34, dx: 30, dy: 60 * q, blur: 26 }); g.pop(); } }
    if (u >= 31) for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2 + 0.2, q = outE(seg(u, 31, 43)); if (q < 1) line(g, -130 + Math.cos(a) * (70 + 210 * q), -190 + Math.sin(a) * (70 + 210 * q), -130 + Math.cos(a) * (110 + 260 * q), -190 + Math.sin(a) * (110 + 260 * q), 12 * (1 - q) + 1, C.red); }
    giant(g, u, 'الهدف', 700, C.ink, { size: 420 }); block(g, u, 474, -780, [['إنت عايز', 84, 300], ['إيه', 170, 900]], C.red, C.white, { min: 330 }); digit(g, u, 2, 400, -270, C.ink, C.white); strip(g, u, 'عايز أوفّر 1000 جنيه في الشهر.', 0, 360, 2.5, { at: 45, size: 74, from: -1100 });
  } },
  { bg: C.paper, from: [-1, 0, 4], draw: (g, u) => { // 3 the example
    const e = outE(seg(u, 0, 10)); g.push(); g.rz(-9); g.paper(C.red, 5, -900, 40 + (1 - e) * 900, 1800, 1700); g.pop(); g.dots(420, -480, 700, 34, C.ink, 0.28); marks(g, u, 7, C.ink);
    const ej = outE(seg(u, 32, 48)); if (u > 31) { g.push(); g.move(-110, mix(0, 306, ej), 20); g.rz(-3 + (1 - ej) * 6); g.rect(18, 26, 760, 330, 4, '#0B0806', { al: 0.4, blur: 40 }); g.rect(0, 0, 760, 330, 4, C.white); g.rect(0, 0, 700, 262, 0, C.paper); g.text('زي كده:', 326, -44, 50, C.ink, { w: 400 }); g.text('مواصلات', 326, 62, 66, C.ink, { w: 800 }); g.text('300 جنيه', -326, 62, 62, C.red, { w: 900, align: 'l' }); g.pop(); }
    cut(g, u, 'camera', -40, -120, 610, { dx: 1500, r0: 14, rot: -5 + kick(u, 29.7, 3, 9), z: 80, sh: 0.45 }); const fl = u < 29.7 ? 0 : Math.exp(-(u - 29.7) / 2.2); if (fl > 0.01) { for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.26; line(g, 110 + Math.cos(a) * 130, -370 + Math.sin(a) * 130, 110 + Math.cos(a) * (260 + 500 * fl), -370 + Math.sin(a) * (260 + 500 * fl), 30 * fl, C.white); } g.circle(110, -370, 300 * fl, C.white, fl); g.rect(0, 0, 1500, 2300, 0, C.white, { al: 0.85 * fl }); }
    giant(g, u, 'المثال', 790, C.white, { size: 380 }); block(g, u, 474, -800, [['ورّيه', 92, 300], ['الشكل', 160, 900]], C.ink, C.white); digit(g, u, 3, -372, -570, C.red, C.white);
  } },
  { bg: C.ink, from: [0, -1, 0], dots: [-480, 560, 900, 32, C.red, 0.95], draw: (g, u) => { // 4 the limits
    marks(g, u, 8, C.paper); cut(g, u, 'tape', -70, -80, 860, { dx: 1400, r0: 40, rot: -6, z: 60, sh: 0.6, beat: 30 }); const q = outE(seg(u, 14, 28)), y = -590; line(g, 0, y, 470 * q, y, 6, C.red); line(g, 0, y, -470 * q, y, 6, C.red); if (q > 0.5) for (const s of [-1, 1]) g.rect(s * 470 * q, y, 6, 70, 0, C.red); void inE;
    giant(g, u, 'الحدود', 710, C.paper, { size: 400 }); block(g, u, 474, -720, [['قوله يقف', 84, 300], ['فين', 170, 900]], C.paper, C.ink, { min: 320 }); digit(g, u, 4, -372, -470, C.red, C.white); strip(g, u, '4 بنود بس. ولو ناقصك حاجة اسألني.', 0, 380, -2.5, { at: 30, size: 72 });
  } },
  { bg: C.paper, from: [1, 0, -3], dots: [520, 600, 820, 34, C.red, 0.9], draw: (g, u) => { // the whole question, ready to screenshot
    marks(g, u, 9, C.ink); const e = outE(seg(u, 0, 11)); g.push(); g.move(0, -90 + (1 - e) * 1700, 10); g.rz(-1.4 + (1 - e) * 10 + wig(u, 3, 0.15)); g.rect(26, 40, 940, 960, 6, '#0B0806', { al: 0.32, blur: 60 }); g.paper(C.white, 9, -470, -480, 940, 960, { k: 0.16 }); for (let i = 0; i < 6; i++) g.rect(0, -330 + i * 142, 880, 3, 0, C.ink, { al: 0.09 }); g.rect(396, 0, 3, 960, 0, C.red, { al: 0.5 }); g.pop();
    const L = [['الدور', 'إنت خبير ميزانية بيت.'], ['الهدف', 'عايز أوفّر 1000 جنيه في الشهر.'], ['المثال', 'زي كده: مواصلات = 300 جنيه.'], ['الحدود', '4 بنود بس. ولو ناقصك حاجة اسألني.']]; L.forEach(([tag, t], i) => { const m = outE(seg(u, 66 + i * 15, 77 + i * 15)); strip(g, u, t, [6, -10, 12, -4][i], -440 + i * 224, [-1.6, 1.3, -1, 1.6][i], { at: 10 + i * 7.5, size: 66, max: 846, tag, seed: 11 + i * 3, tape: false, from: i % 2 ? -1200 : 1200, mark: m }); });
    giant(g, u, 'سؤال كامل.', 700, C.ink, { at: 44, size: 330 }); block(g, u, 474, -800, [['كده بقى', 80, 700]], C.red, C.white, { at: 44, pad: 40 });
  } },
  { bg: C.red, from: [0, 1, 0], dots: [-500, -640, 900, 34, C.ink, 0.85], draw: (g, u) => { // the same AI, a useful answer
    marks(g, u, 10, C.white); const h = 1400, k = h / 1700, X = -196, Y = 128;
    { const v = u - 1, e = outE(seg(v, -1, 9)), sp = spring(v + 1, 0.36, 0.42); g.push(); g.move(X + wig(u, 5, 1.2), Y + (1 - e) * 1600, 60); g.rz(-30 + (1 - sp) * 16 + wig(u, 6, 0.25)); g.scale(mix(1.15, 1, sp)); g.pic('cell', 0, 0, h, { shadow: 0.42, al: 0, blur: 60 }); g.push(); g.move((1041.5 - 779.5) * k, (588.5 - 850) * k); g.rz(34.75); const w = 503.4 * k, hh = 1080.7 * k; g.rect(0, 0, w + 8, hh + 8, 60, C.white); const s = 45 * k, R = w / 2 - 24;
      g.text('خطة التوفير', R, -hh * 0.355, 60 * k * 1.12, C.ink, { w: 900 }); g.rect(0, -hh * 0.325, w - 48, 4, 0, C.ink); const rows: [string, string][] = [['مواصلات', '300'], ['أكل برّه', '400'], ['اشتراكات', '150'], ['شوبنج', '150']]; rows.forEach(([a, b], i) => { const q = outE(seg(u, 24 + i * 8, 34 + i * 8)); if (q <= 0) return; const y = -hh * 0.235 + i * hh * 0.115; g.text(a, R + (1 - q) * 60, y, s * 1.12, C.ink, { w: 600, al: q }); g.text(b, -R, y, s * 1.2, C.ink, { w: 900, align: 'l', al: q }); g.rect(0, y + s * 0.55, (w - 48) * q, 3, 0, C.ink, { al: 0.18 }); });
      const q = spring(u - 60, 0.42, 0.4); if (q > 0) { g.push(); g.move(0, hh * 0.285); g.scale(q); g.rect(0, 0, w - 36, hh * 0.135, 26, C.red); g.text('المجموع', R - 14, s * 0.42, s * 1.1, C.white, { w: 600 }); g.text('1000', -R + 14, s * 0.52, s * 1.5, C.white, { w: 900, align: 'l' }); g.pop(); } g.text('مثال للتوضيح', 0, hh * 0.425, 30 * k * 1.2, C.ink, { w: 500, align: 'c', al: 0.7 * seg(u, 20, 28) }); g.pop(); g.pic('cell', 0, 0, h); g.pop(); }
    giant(g, u, 'إجابة تانية.', 760, C.ink, { size: 330 }); block(g, u, 474, 176, [['نفس', 74, 300], ['الـ AI', 128, 900]], C.ink, C.white, { min: 300 });
  } },
  { bg: C.paper, from: [-1, 0, -3], draw: (g, u) => { // pass it on
    const e = outE(seg(u, 6, 18)); for (let i = 0; i < 17; i++) { const a = -0.62 + (i / 16) * 1.24 - 0.12, k = 0.75 + 0.25 * rnd(i, 4) + 0.16 * Math.exp(-((u + 0.3) % B) / 4), r0 = 330; g.push(); g.move(-100, -120); g.rz((a * 180) / PI); g.rect(r0 + 520 * e * k, 0, 1040 * e * k, 14 + 16 * rnd(i, 7), 0, i % 3 ? C.ink : C.red, { al: e }); g.pop(); }
    marks(g, u, 11, C.ink); cut(g, u, 'horn', -120, -60, 780, { dx: -1500, r0: -14, rot: -9, z: 70, beat: 15 }); giant(g, u, 'ابعتها.', 650, C.ink, { size: 420 }); block(g, u, 474, -720, [['لحد بيقول', 84, 300], ['الـ AI وحش', 128, 900]], C.red, C.white); strip(g, u, 'واحفظها لسؤالك الجاي.', 0, 330, -2, { at: 30, size: 70 });
  } },
  { bg: '#FFFFFF', from: [0, 0, 0], draw: () => 0 },
];
const PILE: [string, number, number, number, number][] = [['board', -470, -760, 760, 0], ['phone', 330, -700, 520, 12], ['bust', -330, 700, 820, 8], ['chess', 430, 640, 640, -8], ['tape', 60, 860, 420, 10], ['camera', -60, -860, 360, -8], ['horn', 452, -400, 350, 16], ['ball', -470, 330, 250, 0]];
/** the mark: everything from the film lands around it */
export const mark = (g: G, u: number) => {
  PILE.forEach(([n, x, y, h, r], i) => { const a = Math.atan2(y, x), at = -3 + i * 1.3; cut(g, u, n, x, y, h, { at, dx: Math.cos(a) * 1300, dy: Math.sin(a) * 1300, r0: i % 2 ? 40 : -40, rot: r, z: 20 + i * 4, sh: 0.24, seed: 40 + i }); });
  g.push(); g.move(-30, -50); g.scale(0.9); g.font = 'CairoV'; const S = 226, w = g.width('AIOLOGY', S, 1000), v = u - 11, e = outE(seg(v, -3, 5)), k = kick(v, 1.7, 1, 9); if (v > -3) { g.push(); g.move(0, -40); g.scale(mix(1.7, 1, e) + 0.03 * k); g.text('AIOLOGY', 0, 70, S, C.ink, { w: 1000, align: 'c', res: 640, al: seg(v, -3, -1) }); g.pop(); const l = outE(seg(u, 24, 38)); line(g, w / 2, 78, -w / 2, 78, 12, C.red, l); }
  const tw = 'الذكاء الاصطناعي ببساطة'; if (u > 26) g.line(tw, 0, 190, 76, C.ink, (i) => { const q = outE(seg(u, 28 + i * 3, 44 + i * 3)); return q > 0 ? { dy: (1 - q) * 110 } : null; }, { w: 700, align: 'c', mask: true }); g.font = 'AlexV'; g.pop();
};
/** One poster on its own sheet: the sheet slides over the last one, everything on it moves with it. */
export const sheet = (g: G, f: number, i: number) => {
  const P = POSTERS[i], u = f - AT[i], n = (AT[i + 1] ?? AT[i] + 90) - AT[i], [sx, sy, sr] = P.from, e = i ? whip(seg(u, -5, 5), 2.1) : 1; if (e <= 0) return; const life = cl(u / n), z = 1.0 + 0.045 * smooth(life);
  g.push(); g.move(sx * (1 - e) * (W + 160), sy * (1 - e) * (H + 200)); g.rz(sr * (1 - e)); if (e < 1) g.rect(0, 0, W + 60, H + 60, 0, '#000000', { al: 0.5, blur: 110 }); if (i === POSTERS.length - 1) g.rect(0, 0, W * 1.5, H * 1.4, 0, '#FFFFFF'); else g.lay(g.bake('ground ' + i, 1520, 2480, 1.25 * g.s, () => { g.paper(P.bg, i + 1, -760, -1240, 1520, 2480, { k: P.bg === C.ink ? 0.9 : 0.3 }); if (P.dots) g.dots(...P.dots); }), 1520, 2480); if (i === POSTERS.length - 1) { g.scale(z); mark(g, u); } else { const f0 = () => foot(g, i ? u : u + 8, i + 1, P.bg === C.paper && i !== 6 ? C.ink : P.bg === C.ink ? C.paper : C.white); if (i !== 6) f0(); g.push(); g.move(SAFE.x, SAFE.y); g.scale(SAFE.k * z); P.draw(g, u); g.pop(); if (i === 6) f0(); } g.pop();
};
