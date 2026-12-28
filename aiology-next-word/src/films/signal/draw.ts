// The cut: which world each instant looks at, the joins (both sides moving inside one shutter), and the words.
import { cl, Offline, outQ, seg, Shot, smooth, H, W, inQ } from './gl';
import { buildCity } from './city'; import { buildGlobe } from './globe'; import { buildFibre } from './fibre'; import { buildHall } from './hall'; import { buildBoard } from './board'; import { buildMatrix } from './matrix'; import { buildLines, buildMark } from './words';
import { T } from './time';
import { fitK } from '../fit';
const make = { city: buildCity, globe: buildGlobe, fibre: buildFibre, hall: buildHall, board: buildBoard, matrix: buildMatrix, lines: buildLines, mark: buildMark }; type Made = { [K in keyof typeof make]: ReturnType<(typeof make)[K]> }; const made: Partial<Made> = {}; const w = <K extends keyof typeof make>(k: K): Made[K] => (made[k] ??= make[k]() as never) as Made[K];
const re = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * ((f - a) / (b - a));
const B = T.back;
// [first frame, frames of overlap with the one before, the shot]
const CUT: [number, number, (f: number) => Shot][] = [
  [0, 0, (f) => w('city').shot(f)], [T.globe - 9, 5, (f) => w('globe').shot(f)], [T.fibre - 3, 8, (f) => w('fibre').shot(f)], [T.hall - 8, 10, (f) => w('hall').shot(f)], [T.board - 7, 9, (f) => w('board').shot(f)], [T.one - 5, 5, (f) => w('matrix').shot(f)],
  [B, 6, (f) => w('board').shot(re(f, B, B + 14, T.die + 8, T.board - 8))], [B + 13, 5, (f) => w('hall').shot(re(f, B + 13, B + 27, T.board + 2, T.hall + 34))], [B + 26, 5, (f) => w('fibre').shot(re(f, B + 26, B + 40, T.hall - 16, T.fibre + 14))], [B + 39, 5, (f) => w('globe').shot(re(f, B + 39, B + 52, T.fibre + 2, T.globe - 2))], [T.home - 17, 6, (f) => w('city').homeShot(f)],
  [T.w2 - 8, 1, (f) => w('matrix').burst(f, seg(f, T.w2 - 8, T.w2), 0)], [T.w2, 1, (f) => w('city').homeShot(f)], [T.w3 - 8, 1, (f) => w('matrix').burst(f, seg(f, T.w3 - 8, T.w3), 1)], [T.w3, 1, (f) => w('city').homeShot(f)], [T.w4 - 8, 1, (f) => w('matrix').burst(f, seg(f, T.w4 - 8, T.w4), 2)], [T.w4, 1, (f) => w('city').homeShot(f)],
  [T.line1 - 6, 6, (f) => w('lines').shot(f)], [T.mark + 3, 4, (f) => w('mark').shot(f)],
];
let R: Offline | null = null, gl: HTMLCanvasElement;
// more instants where the lens is fast, so the smear stays smooth
const FAST: [number, number][] = [[T.press, T.lift + 22], [T.lift + 42, T.lift + 62], [T.globe - 14, T.globe + 14], [T.fibre - 16, T.fibre + 4], [T.hall - 26, T.hall + 2], [T.hall + 34, T.hall + 54], [T.board - 14, T.board + 10], [T.die - 6, T.one + 6], [T.many, T.many + 20], [T.gather, T.word], [T.back - 6, T.home + 2], [T.line1 - 8, T.line1 + 6], [T.line2 - 8, T.line2 + 6], [T.mark - 16, T.mark + 26]];
export const samples = (f: number) => (f > T.mark + 48 ? 32 : FAST.some(([a, b]) => f >= a && f <= b) ? 26 : 16);
type Title = { a: number; b: number; y: number; size: number; lines: string[]; ink?: string };
const TITLES: Title[] = [
  { a: T.lift + 6, b: T.globe - 20, y: 330, size: 128, lines: ['سؤالك', 'راح فين؟'] }, { a: T.globe + 12, b: T.launch + 34, y: 270, size: 104, lines: ['ممكن يعدّي', 'قارات'] }, { a: T.fibre + 14, b: T.hall - 24, y: 330, size: 116, lines: ['نور جوّه', 'شعرة إزاز'] }, { a: T.hall + 40, b: T.board - 12, y: 330, size: 124, lines: ['آلاف', 'الأجهزة'] }, { a: T.board + 16, b: T.die - 8, y: 300, size: 116, lines: ['وشرايح', 'بتحسب'] },
  { a: T.one + 6, b: T.many - 6, y: 300, size: 128, lines: ['ضرب وجمع.', 'بس.'], ink: '#1D1240' }, { a: T.many + 18, b: T.gather + 4, y: 330, size: 124, lines: ['مليارات', 'المرات'], ink: '#1D1240' }, { a: T.word - 2, b: T.back - 6, y: 330, size: 116, lines: ['عشان', 'كلمة واحدة'], ink: '#1D1240' }, { a: T.home + 4, b: T.off + 2, y: 210, size: 84, lines: ['وبيعيدها مع كل كلمة'] },
];
const titles = (c: CanvasRenderingContext2D, f: number) => TITLES.forEach((t) => {
  if (f < t.a || f > t.b + 9) return; if (t.a === T.home + 4 && [T.w2, T.w3, T.w4].some((x) => f >= x - 8 && f < x)) return; c.save(); c.font = `700 ${t.size}px Cairo`; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.direction = 'rtl'; const lh = t.size * 1.16; let n = 0; const out = inQ(seg(f, t.b, t.b + 8), 3);
  t.lines.forEach((ln, li) => { c.font = `700 ${t.size}px Cairo`; const fk = fitK(ln, (q) => c.measureText(q).width); if (fk < 1) c.font = `700 ${t.size * fk}px Cairo`; const words = ln.split(' '), sp = c.measureText(' ').width, wd = words.map((q) => c.measureText(q).width); let x = t.lines.length > 1 ? W - 96 : (W + wd.reduce((p, q) => p + q, 0) + sp * (words.length - 1)) / 2; words.forEach((q, i) => { const u = seg(f, t.a + n * 3, t.a + n * 3 + 16), k = outQ(u, 4.5), y = t.y + li * lh; c.save(); c.beginPath(); c.rect(x - wd[i] - 40, y - t.size * 1.06, wd[i] + 80, t.size * 1.5); c.clip(); c.fillStyle = t.ink ?? '#FFFFFF'; c.globalAlpha = cl(u * 5); if (!t.ink) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 36; } c.fillText(q, x, y + (1 - k) * t.size * 1.5 - out * t.size * 1.7); c.restore(); x -= wd[i] + sp; n++; }); }); c.restore();
});
export const frame = (out: CanvasRenderingContext2D, f: number, n = samples(f), scale = 1) => {
  if (!R) { gl = document.createElement('canvas'); R = new Offline(gl, scale); }
  R.begin(); const sets = new Map<number, number[]>(), ts: number[] = [], put = (c: number, t: number) => { if (!sets.has(c)) sets.set(c, []); sets.get(c)!.push(ts.length); ts.push(t); };
  for (let i = 0; i < n; i++) { const t = f + 0.55 * ((i + 0.5) / n - 0.5); let c = 0; while (c + 1 < CUT.length && t >= CUT[c + 1][0]) c++; const ov = CUT[c][1], k = ov > 1 && c ? smooth(seg(t, CUT[c][0], CUT[c][0] + ov)) : 1; const inNew = (i * 0.618034 + 0.5) % 1 < k; put(inNew ? c : c - 1, t); }
  sets.forEach((ids, c) => ids.forEach((i, j) => R!.sample(CUT[c][2](ts[i]), j, ids.length, 1 / n)));
  const white = smooth(seg(f, T.mark - 1, T.mark + 5)) * (1 - smooth(seg(f, T.mark + 6, T.mark + 16))); R.end({ flash: white, bloom: f > T.mark + 6 ? 0 : 0.14 }, f); out.imageSmoothingQuality = 'high'; out.drawImage(gl, 0, 0, W, H); titles(out, f);
};
