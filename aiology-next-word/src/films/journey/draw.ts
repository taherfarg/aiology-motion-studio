// The master: which nested chain is on, how deep the lens is, the traveller, the words, the shutter.
import { al, ball, box, burst, cl, Ctx, dive, glow, H, inQ, K, line, mix, mixC, outQ, rnd, rr, seg, smooth, spring, tail, TAU, text, Title, title, vol, W, whip, World } from './engine';
import { again, board, core, dc, hall, mark } from './far';
import { CAIRO, earth, FAR, lift, sea, tunnel, tunnelBall } from './earth';
import { building, city, phone, Q, room, SLOTS } from './home';
import { T, track } from './timeline';

const spinT = (f: number) => smooth(seg(f, 911, 931));
const turn = (f: number): [number, number] => [mix(FAR[0], CAIRO[0], spinT(f)), mix(FAR[1], CAIRO[1], spinT(f)) - 8 * Math.sin(Math.PI * spinT(f))];
const OUT: World[] = [earth('cairo'), city, building, room, phone];
const IN: World[] = [earth('sea', undefined, city), sea, tunnel, dc, hall, board, core];
const BACK: World[] = [earth('far', turn), dc, hall, board, core];
const HOME: World[] = [earth('cairo', turn), city, building, room, phone];
const CHAT: World[] = [phone, again];
const END: World[] = [mark, phone];

type Shot = { ws: World[]; d: number; id: number };
const shot = (f: number): Shot => {
  if (f < T.launch) return { id: 0, ws: OUT, d: track(f, [[0, 4], [T.out - 1, 4], [T.out + 17, 3.04, 2.4], [T.out + 27, 3], [T.out + 41, 2.03, 2.4], [T.out + 51, 2], [T.out + 64, 1.05, 2.4], [T.out + 74, 1], [T.earth, 0.012, 2.3], [T.launch, 0]]) };
  if (f < T.rewind) return { id: 1, ws: IN, d: track(f, [[T.sea - 10, 0], [T.sea + 9, 1, 2.3], [T.tunnel - 16, 1.05], [T.tunnel + 3, 2, 2.4], [T.dc - 16, 2.07], [T.dc + 3, 3, 2.4], [T.hall - 14, 3.09], [T.hall + 3, 4, 2.3], [T.board - 14, 4.16], [T.board + 3, 5, 2.4], [T.core - 14, 5.1], [T.core + 2, 6, 2.2]]) };
  if (f < 921) return { id: 2, ws: BACK, d: 4 - track(f, [[T.rewind, 0], [918, 3.97, 1.7], [921, 4]]) };
  if (f < T.home) return { id: 3, ws: HOME, d: track(f, [[921, 0], [924, 0.02], [T.home, 4, 1.75]]) };
  if (f < T.close) { let d = 0; T.loop.forEach((l, i) => { d = Math.max(d, whip(seg(f, l, l + 8), 2) * (1 - whip(seg(f, l + 13, l + 22 - i), 2))); }); return { id: 4, ws: CHAT, d }; }
  return { id: 5, ws: END, d: 1 - track(f, [[T.close, 0], [T.mark + 5, 1, 2.2]]) };
};
const roll = (f: number) => { let r = 0; const b = (a: number, z: number, k: number) => { const t = seg(f, a, z); r += k * Math.sin(Math.PI * t) ** 2; }; b(T.out, T.out + 17, -0.05); b(T.out + 27, T.out + 41, 0.05); b(T.out + 51, T.out + 64, -0.05); b(T.out + 74, T.earth, 0.09); b(T.sea - 10, T.sea + 9, 0.1); b(T.tunnel - 16, T.tunnel + 3, -0.12); b(T.dc - 16, T.dc + 3, 0.12); b(T.board - 14, T.board + 3, 0.05); b(T.many - 4, T.many + 34, -0.08); b(T.rewind, 921, 0.16); b(921, T.home, -0.16); return r; };

const ink = () => K.ink, white = () => K.white;
/** The hook's words hold still while worlds change under them: ink on light fields, white in space. */
const hookInk = (f: number) => (f > T.out + 83 ? K.white : K.ink);
export const TITLES: Title[] = [
  { lines: ['سؤالك للـ AI', 'بيروح فين؟'], from: -30, to: T.launch - 2, y: 268, size: 118, color: hookInk, key: 'فين', box: (f) => (f > T.out + 83 ? K.coral : K.ink), on: white, push: -0.6 },
  { lines: ['بيتحوّل', 'لنبضات نور'], from: T.launch + 1, to: T.sea - 4, y: 290, size: 108, color: white, key: 'نور', box: () => K.yellow, on: ink },
  { lines: ['ممكن يعدّي', 'من تحت البحر'], from: T.sea + 7, to: T.tunnel - 9, y: 250, size: 104, color: ink, key: 'البحر', box: () => K.tealD, on: white },
  { lines: ['لحد ما يوصل', 'مركز بيانات'], from: T.dc + 6, to: T.hall - 8, y: 280, size: 108, color: ink, key: 'بيانات', box: () => K.coral, on: white },
  { lines: ['آلاف الأجهزة'], from: T.hall + 3, to: T.board - 7, y: 330, size: 116, color: () => K.violetD, key: 'آلاف', box: () => K.violetD, on: white },
  { lines: ['وجواها', 'شرايح بتحسب'], from: T.board + 6, to: T.core - 8, y: 280, size: 108, color: ink, key: 'بتحسب', box: () => K.ink, on: white },
];

/** A solid card for words that must sit on a busy field. */
const card = (c: Ctx, f: number, from: number, to: number, y: number, lines: [string, number][], bg: string, fg: string) => {
  if (f < from || f > to) return; const p = spring(f, from, 2, 8.5) * (1 - inQ(seg(f, to - 7, to), 2.4)); if (p <= 0) return;
  c.save(); c.translate(540, y); c.rotate(-0.035 * p + (1 - p) * 0.3); c.scale(p, p); const h = lines.reduce((a, l) => a + l[1] * 1.3, 0) + 60; let w = 0; lines.forEach(([t, s]) => { c.font = `700 ${s}px Cairo`; w = Math.max(w, c.measureText(t).width); }); w += 130;
  box(c, -w / 2 + 14, -h / 2 + 22, w, h, 54, al(K.ink, 0.25)); box(c, -w / 2, -h / 2, w, h, 54, bg); let yy = -h / 2 + 30; lines.forEach(([t, s], i) => { const q = spring(f, from + 4 + i * 4, 2, 9); c.save(); c.beginPath(); c.rect(-w / 2, yy - s * 0.05, w, s * 1.38); c.clip(); text(c, t, 0, yy + s * 0.96 + (1 - q) * s * 1.3, s, fg); c.restore(); yy += s * 1.3; }); c.restore();
};

/** The answer rides the lens home. */
const tile = (c: Ctx, f: number) => {
  if (f < T.word - 2 || f >= T.home) return; const p = spring(f, T.word - 2, 2.2, 7), land = smooth(seg(f, T.home - 13, T.home)), fly = seg(f, T.rewind, T.rewind + 14) * (1 - land);
  const s0 = SLOTS[0], x = mix(540 + 16 * Math.sin(f / 5) * fly, s0.x, land), y = mix(1010 - 30 * fly + 14 * Math.cos(f / 4) * fly, s0.y, land), s = p * mix(mix(1, 0.86, fly), SLOTS[0].bw / 624, land), an = 0.07 * Math.sin(f / 6) * fly - 0.04 * (1 - fly) * (1 - land);
  burst(c, f, T.word, 540, 1010, 760, [K.white, K.mint, K.yellow], 22, 24);
  c.save(); c.translate(x, y); c.rotate(an); c.scale(s, s); box(c, -334 + 16, -196 + 32, 668, 392, 92, al(K.ink, 0.24)); box(c, -334, -196, 668, 392, 92, K.white); vol(c, () => rr(c, -312, -174, 624, 348, 74), K.mint, [K.mintD, -80, -100, 280, 240, 0.8]); text(c, SLOTS[0].w, 0, 64, 191, K.white); c.restore();
};
/** Lines of speed around the lens on the long rushes. */
const streaks = (c: Ctx, f: number, a: number, z: number, out: boolean) => {
  const t = seg(f, a, z), k = Math.sin(Math.PI * t) ** 1.5; if (k <= 0) return; for (let i = 0; i < 44; i++) { const an = rnd(i, 71) * TAU; let u = (rnd(i, 72) + f * (0.09 + 0.05 * rnd(i, 73))) % 1; if (!out) u = 1 - u; const r0 = 420 + u * 900, r1 = r0 + 130 + u * 260; line(c, [540 + Math.cos(an) * r0, 960 + Math.sin(an) * r0, 540 + Math.cos(an) * r1, 960 + Math.sin(an) * r1], 3 + 7 * u, al(K.white, 0.5 * k * Math.sin(Math.PI * u))); }
};

const traveller = (c: Ctx, f: number) => {
  if (f < T.press + 12) { // the typed question; the press shrinks it into the ball
    const t = whip(seg(f, T.press + 1, T.press + 11), 2), w = mix(880, 92, t), h = mix(206, 92, t), y = 900 - 26 * Math.sin(Math.PI * t), kick = 1 + 0.05 * Math.sin(Math.PI * seg(f, T.press - 2, T.press + 5));
    c.save(); c.translate(540, y); c.scale(kick, kick); box(c, -w / 2 + 10, -h / 2 + 22, w, h, h / 2, al(K.coralDD, 0.4)); box(c, -w / 2, -h / 2, w, h, h / 2, t > 0.5 ? mixC(K.white, K.coral, (t - 0.5) * 2) : K.white);
    if (t < 0.75) { c.save(); c.globalAlpha = 1 - t * 1.33; c.scale(1 - t * 0.7, 1 - t * 0.7); text(c, Q, 0, 34, 98, K.ink); c.restore(); } c.restore(); if (t >= 1) ball(c, 540, 900, 40);
    if (t > 0.85) ball(c, 540, y, 42 * seg(t, 0.85, 1)); return;
  }
  if (f < T.launch) { const land = whip(seg(f, T.earth - 6, T.earth + 6), 2), x = 540 + 34 * Math.sin((f - T.press - 12) / 7) * (1 - land), y = mix(900 + 16 * Math.sin((f - T.press - 12) / 5), 1060, land), r = 42 * (1 + 0.25 * Math.sin(Math.PI * seg(f, T.out, T.out + 10))) * (1 - 0.3 * land); if (land < 1) tail(c, x, y, -Math.PI / 2 + 0.1 * Math.sin(f / 7), 300 * (1 - land), r * 1.05, K.white, 0.75); ball(c, x, y, r, { ang: Math.PI / 2, stretch: 0.14 * (1 - land), spin: 0.2 * Math.sin(f / 8) }); burst(c, f, T.earth + 4, 540, 1060, 190, [K.white, K.coral, K.yellow], 12, 16); return; }
  if (f < T.sea + 4) { const up = lift(f), y = 1060 - 118 * up; burst(c, f, T.launch, 540, 1060, 240, [K.white, K.yellow, K.coral], 14, 18); const r = 32 + 16 * up; tail(c, 540 - 10, y, Math.PI, 0, r, K.white); ball(c, 540 - 40 * up, y, r * (1 - seg(f, T.sea - 2, T.sea + 4)), { ang: Math.PI, stretch: 0.16 * up, spin: 0.35 * Math.sin(f / 7) }); return; }
  if (f > T.tunnel - 1 && f < T.dc - 3) { const i = outQ(seg(f, T.tunnel, T.tunnel + 14), 3), o = whip(seg(f, T.dc - 16, T.dc - 3), 1.8), b = tunnelBall(f), x = mix(b.x, 540, o), y = mix(mix(2300, b.y, i), 1010, o), r = mix(mix(230, b.r, i), 14, o); glow(c, x, y, r * 2.6, K.yellowL, 0.7); tail(c, x, y, -Math.PI / 2 + 0.12 * Math.cos(f / 9), 420 * i * (1 - o), r, K.white, 0.7); ball(c, x, y, r, { spin: 0.4 * Math.sin(f / 6) }); }
};

/** One instant of the film. */
export const paint = (c: Ctx, f: number) => {
  const s = shot(f), r = roll(f); let g = 1, gx = 540, gy = 1330;
  if (f < T.out + 6) g = 1.05 - 0.05 * outQ(seg(f, 0, 9), 2) + 0.075 * Math.sin(Math.PI * seg(f, T.press - 5, T.out + 6)) ** 2;
  if (f > T.home && f < T.mark + 5) { g = 1 + 0.045 * seg(f, T.full, T.close) * (1 - whip(seg(f, T.close, T.mark + 2), 2)); gy = 1000; }
  c.save(); c.translate(gx, gy); c.scale(g, g); c.translate(-gx, -gy); c.translate(540, 960); c.rotate(r); c.translate(-540, -960);
  dive(c, f, s.ws, s.d); c.restore();
  streaks(c, f, T.rewind + 4, 918, false); streaks(c, f, 926, T.home - 2, true);
  traveller(c, f); tile(c, f);
  TITLES.forEach((t) => title(c, f, t));
  card(c, f, T.tunnel + 6, T.dc - 9, 520, [['حوالي 200 ألف كم', 100], ['في الثانية', 84]], K.white, K.ink);
  card(c, f, T.cell - 14, T.many + 5, 380, [['كله ضرب وجمع', 112]], K.ink, K.white);
  card(c, f, T.many + 14, T.implode + 12, 380, [['مليارات المرات…', 104]], K.ink, K.white);
  title(c, f, { lines: ['عشان كلمة واحدة'], from: T.word - 6, to: T.rewind + 10, y: 480, size: 108, color: ink, key: 'واحدة', box: () => K.ink, on: white, push: -1 });
  card(c, f, T.home + 4, T.full + 8, 370, [['والحسبة بتتعاد', 96], ['مع كل كلمة', 96]], K.ink, K.white);
  title(c, f, { lines: ['كل ده في ثواني'], from: T.full + 14, to: T.close + 4, y: 380, size: 116, color: ink, key: 'ثواني', box: () => K.ink, on: white, push: -1 });
  if (f > T.mark + 22) { title(c, f, { lines: ['الذكاء الاصطناعي ببساطة'], from: T.mark + 24, to: 9999, y: 1190, size: 74, color: ink, key: 'ببساطة', box: () => K.yellow, on: ink }); }
};

/** Travel of the picture during one frame, in pixels at the edge: decides how many instants the shutter needs. */
const travel = (f: number) => {
  const a = shot(f - 0.3), b = shot(f + 0.3), dz = a.id === b.id ? Math.abs(a.d - b.d) / 0.6 : 0.05; let v = dz * 2.3 * 900 + Math.abs(roll(f + 0.3) - roll(f - 0.3)) / 0.6 * 900;
  if (f > T.core - 4 && f < T.many + 40) v += f > T.cell + 2 && f < T.many ? 8 : 130; if (f > T.sea + 8 && f < T.tunnel) v += 115; if (f >= T.tunnel - 4 && f < T.dc) v += 90; if (f > T.hall && f < T.board) v += 30; if (f > T.implode && f < T.word + 6) v += 70; if (f > T.press - 10 && f < T.out + 12) v += 60; if (f > T.board + 14 && f < T.board + 36) v += 60; if (f > T.mark && f < T.mark + 24) v += 150;
  return v;
};
export const SHUTTER = 0.55;
export const samples = (f: number, max = 26) => Math.round(cl((travel(f) * SHUTTER) / 6, 1, max));

let buf: HTMLCanvasElement | null = null; let acc: Float32Array | null = null;
/** A finished frame: instants averaged in light, then a breath of film grain. */
export const frame = (out: Ctx, f: number, max = 26) => {
  if (!buf) { buf = document.createElement('canvas'); buf.width = W; buf.height = H; acc = new Float32Array(W * H * 3); }
  const c = buf.getContext('2d', { willReadFrequently: true })!, n = samples(f, max), A = acc!; if (n > 1) A.fill(0); let im: ImageData | null = null;
  for (let i = 0; i < n; i++) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; paint(c, f + (n > 1 ? SHUTTER * ((i + 0.5) / n - 0.5) : 0)); im = c.getImageData(0, 0, W, H); if (n > 1) { const d = im.data; for (let p = 0, q = 0; q < A.length; p += 4, q += 3) { A[q] += d[p] * d[p]; A[q + 1] += d[p + 1] * d[p + 1]; A[q + 2] += d[p + 2] * d[p + 2]; } } }
  const d = im!.data; let s = (Math.floor(f) * 7919 + 17) & 0x7fffffff; const inv = 1 / n;
  for (let p = 0, q = 0; q < A.length; p += 4, q += 3) { s = (s * 1103515245 + 12345) & 0x7fffffff; const g = ((s >> 16) & 7) - 3.5; if (n === 1 && d[p] > 252 && d[p + 1] > 252 && d[p + 2] > 252) continue; if (n > 1) { d[p] = Math.sqrt(A[q] * inv) + g; d[p + 1] = Math.sqrt(A[q + 1] * inv) + g; d[p + 2] = Math.sqrt(A[q + 2] * inv) + g; } else { d[p] += g; d[p + 1] += g; d[p + 2] += g; } }
  out.putImageData(im!, 0, 0);
};
