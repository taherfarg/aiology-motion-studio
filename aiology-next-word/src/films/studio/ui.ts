// The studio on the laptop's screen, drawn with Canvas 2D. The stage is a hole in it: the poster is laid under by the shader.
import { cl, mix, outE, rnd, seg, smooth, spring } from '../lie/engine';
import { held } from '../collage/draw';
import { SAFE } from '../collage/posters';
import { CODE } from './code';
import { ACTS, END_OF, POST, Role, ROLES } from './score';
import { at, AT, B, T } from './time';
export const UW = 3200, UH = 2000, ST = { x: 36, y: 116, w: 1040, h: 1848 };
/** from a poster's own coordinates (before it is set into the safe area) to the screen */
export const st = (x: number, y: number): [number, number] => [ST.x + ((x * SAFE.k + SAFE.x + 540) / 1080) * ST.w, ST.y + ((y * SAFE.k + SAFE.y + 960) / 1920) * ST.h];
const Q = { bg: '#141110', panel: '#1F1B18', deep: '#181412', line: '#383029', text: '#E4DACA', dim: '#95897A', red: '#E8341F', paper: '#EFE4CB' };
type C = CanvasRenderingContext2D;
type Box = { x: number; y: number; w: number; h: number };
const PC: Box = { x: 1112, y: 116, w: 668, h: 640 }, PG: Box = { x: 1112, y: 788, w: 668, h: 452 }, PK: Box = { x: 1812, y: 116, w: 748, h: 1124 }, PL: Box = { x: 2592, y: 116, w: 572, h: 560 }, PY: Box = { x: 2592, y: 708, w: 572, h: 532 }, PT: Box = { x: 1112, y: 1272, w: 2052, h: 692 };
const LIB = ['ball', 'phone', 'bust', 'hand', 'chess', 'board', 'camera', 'tape', 'cell', 'horn', 'dart', 'paper'];
const cell = (n: string): Box => { const i = Math.max(0, LIB.indexOf(n)), s = 118; return { x: PL.x + PL.w - 28 - ((i % 4) + 1) * s - (i % 4) * 14, y: PL.y + 92 + Math.floor(i / 4) * (s + 16), w: s, h: s }; };
const SW = ['#EFE4CB', '#12100E', '#DF2718', '#FFFFFF'], swatch = (i: number): [number, number] => [PC.x + PC.w - 74 - i * 104, PC.y + PC.h - 62];
const TL = { x: PT.x + 28, w: 1790, y: PT.y + 116, row: 90 }, tx = (f: number) => TL.x + (f / T.end) * TL.w;
const rr = (c: C, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, Math.max(0.01, w), Math.max(0.01, h), Math.min(r, Math.max(0, w) / 2, Math.max(0, h) / 2)); };
const fill = (c: C, x: number, y: number, w: number, h: number, r: number, col: string) => { if (w <= 0) return; rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); };
const say = (c: C, t: string, x: number, y: number, s: number, col: string, w = 600, al: CanvasTextAlign = 'right', font = 'CairoV') => { c.font = `${w} ${s}px ${font}`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.direction = font === 'MonoV' ? 'ltr' : 'rtl'; c.fillStyle = col; c.fillText(t, x, y); };
const clip = (c: C, b: Box, fn: () => void) => { c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip(); fn(); c.restore(); };
const thumb = (c: C, n: string, x: number, y: number, s: number) => { const im = held.get(n); if (!im) return; const k = Math.min(s / im.width, s / im.height); c.drawImage(im, x + (s - im.width * k) / 2, y + (s - im.height * k) / 2, im.width * k, im.height * k); };
const tc = (f: number) => { const s = Math.floor(f / 30); return `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}:${String(Math.floor(f % 30)).padStart(2, '0')}`; };

/** everything that never changes, painted once */
let still: HTMLCanvasElement | null = null;
const base = () => {
  if (still) return still; still = document.createElement('canvas'); still.width = UW; still.height = UH; const c = still.getContext('2d')!; c.fillStyle = Q.bg; c.fillRect(0, 0, UW, UH);
  fill(c, 0, 0, UW, 88, 0, Q.deep); c.fillStyle = Q.line; c.fillRect(0, 87, UW, 2); fill(c, 40, 28, 32, 32, 16, Q.red); say(c, 'AIOLOGY', 88, 58, 40, '#FFF', 1000, 'left'); say(c, 'ستوديو', 392, 57, 34, Q.dim, 500);
  let x = 1020; ['ملف', 'تعديل', 'مشهد', 'قصاصات', 'حركة'].forEach((m) => { say(c, m, x, 56, 32, Q.text, 500); x -= c.measureText(m).width + 42; }); say(c, 'اسأل صح', 1770, 56, 34, '#FFF', 800, 'center'); say(c, '1080×1920  30 fps', 1980, 55, 28, Q.dim, 500, 'left', 'MonoV');
  const panel = (b: Box, t: string, sub: string) => { fill(c, b.x, b.y, b.w, b.h, 14, Q.panel); rr(c, b.x, b.y, b.w, b.h, 14); c.strokeStyle = Q.line; c.lineWidth = 2; c.stroke(); say(c, t, b.x + b.w - 28, b.y + 52, 34, '#FFF', 800); say(c, sub, b.x + 28, b.y + 50, 26, Q.dim, 500, 'left', 'MonoV'); };
  panel(PC, 'الحركة', 'spring()'); panel(PG, 'سجل الشغل', '30 fps'); panel(PK, 'الكود', 'posters.ts'); panel(PL, 'القصاصات', '12'); panel(PY, 'الطبقات', ''); panel(PT, 'التايم لاين', '');
  LIB.forEach((n) => { const b = cell(n); fill(c, b.x, b.y, b.w, b.h, 10, Q.paper); thumb(c, n, b.x + 10, b.y + 10, b.w - 20); });
  SW.forEach((s, i) => { const [a, b] = swatch(i); c.beginPath(); c.arc(a, b, 36, 0, 7); c.fillStyle = s; c.fill(); c.strokeStyle = '#5A5046'; c.lineWidth = 3; c.stroke(); });
  // curve grid
  c.strokeStyle = '#2E2823'; c.lineWidth = 2; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(PC.x + 40 + i * 98, PC.y + 84); c.lineTo(PC.x + 40 + i * 98, PC.y + 324); c.stroke(); } for (let i = 0; i <= 3; i++) { c.beginPath(); c.moveTo(PC.x + 40, PC.y + 84 + i * 80); c.lineTo(PC.x + 628, PC.y + 84 + i * 80); c.stroke(); }
  c.strokeStyle = Q.red; c.lineWidth = 7; c.beginPath(); for (let u = 0; u <= 30; u += 0.25) { const px = PC.x + 40 + (u / 30) * 588, py = PC.y + 324 - spring(u, 0.36, 0.42) * 185; if (u) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
  ['البوسترات', 'القصاصات', 'الكلام', 'الضربات', 'الكاميرا', 'الإيقاع'].forEach((t, i) => { const y = TL.y + i * TL.row; fill(c, TL.x, y, TL.w, TL.row - 12, 8, Q.deep); say(c, t, PT.x + PT.w - 28, y + 52, 31, Q.text, 600); });
  for (let s = 0; s <= 36; s += 2) say(c, `${s}s`, tx(s * 30), TL.y - 14, 22, Q.dim, 500, 'center', 'MonoV');
  for (let f = 0; f < T.end; f += B) { const big = (f / B) % 4 === 0; c.fillStyle = big ? '#F5C431' : '#6B5B33'; c.fillRect(tx(f), TL.y + 5 * TL.row + (big ? 12 : 26), 4, big ? 54 : 26); }
  c.clearRect(ST.x, ST.y, ST.w, ST.h); return still;
};
const token = /("[^"]*"?)|(\/\/.*)|(\b\d+(?:\.\d+)?\b)|(\b(?:const|for|if|let|of|return|void|draw|bg|from)\b)|(\b[a-zA-Z_]\w*(?=\())/g;
const code = (c: C, l: string, x: number, y: number) => { let k = 0; const put = (t: string, col: string) => { say(c, t, x, y, 25, col, 500, 'left', 'MonoV'); x += c.measureText(t).width; }; for (const m of l.matchAll(token)) { if (m.index > k) put(l.slice(k, m.index), Q.text); put(m[0], m[1] ? '#F0A35B' : m[2] ? Q.dim : m[3] ? '#F5C431' : m[4] ? '#FF7261' : '#8FC1FF'); k = m.index + m[0].length; } if (k < l.length) put(l.slice(k), Q.text); };

// ---------------------------------------------------------------- cursors: arrive on the frame, travel for d frames
type Key = { f: number; x: number; y: number; d: number; hold?: number };
const PATH: Record<Role, Key[]> = { cut: [], text: [], move: [], ink: [], lens: [], eye: [] };
POST.forEach((p, i) => {
  const a = AT[i], e = END_OF(i), add = (r: Role, f: number, xy: [number, number], d: number, hold?: number) => PATH[r].push({ f: a + f, x: xy[0], y: xy[1], d, hold }); const s = cell(p.pic), o = st(p.o[0] + 60, p.o[1] + 40), bl = st(p.b[0], p.b[1]), br = st(p.b[0] - p.b[2], p.b[1] + p.b[3]);
  add('cut', -7, [s.x + 70, s.y + 70], 12); add('cut', 8, o, 13, 1); add('cut', 20, [o[0] + 46, o[1] + 70], 9); if (p.ex.who !== 'cut') add('cut', 38, [PL.x + 200, PL.y + 420], 14); add('text', 3, bl, 13); add('text', 13, br, 9, 1); add('text', 25, [PK.x + 330, PK.y + 700], 10);
  add('move', 7, st(120, p.by - 90), 9, 1); add('move', 20, [PC.x + 430, PC.y + 400], 11); add('move', 38, [PC.x + 300 + 200 * rnd(i), PC.y + 470], 10); const sw = swatch(Math.max(0, SW.indexOf(p.bg)));
  add('ink', -8, [sw[0], sw[1]], 12, 1); add('ink', 6, st(-300 + 600 * rnd(i, 3), -500 + 900 * rnd(i, 5)), 11); add('ink', 34, [PY.x + 240, PY.y + 150 + 70 * (i % 4)], 16);
  for (let q = 0; q < e - a; q += 30) add('lens', q + 2, [tx(a + q) + 26, TL.y + 4 * TL.row + 44 - 20 * rnd(i, q)], 12); add('eye', 14, [PG.x + 250, PG.y + 330], 16); add('eye', 40, st(-420, -925), 16);
  add(p.ex.who, p.ex.at, st(p.ex.p[0], p.ex.p[1]), 12, 1); if (p.ex.who !== 'lens' && i < 11) add(p.ex.who, p.ex.at + 22, p.ex.who === 'text' ? [PK.x + 360, PK.y + 820] : p.ex.who === 'move' ? [PC.x + 420, PC.y + 440] : [PG.x + 330, PG.y + 250], 14);
});
(Object.keys(PATH) as Role[]).forEach((r) => PATH[r].sort((a, b) => a.f - b.f));
const arc = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const where = (r: Role, f: number) => { const P = PATH[r]; let i = 0; while (i + 1 < P.length && f >= P[i + 1].f - Math.min(P[i + 1].d, P[i + 1].f - P[i].f)) i++; const k = P[i], q = P[i - 1] ?? k, d = Math.max(1, Math.min(k.d, k.f - q.f)), t = arc(cl((f - k.f + d) / d)), bow = Math.sin(t * Math.PI) * 0.09; const dx = k.x - q.x, dy = k.y - q.y; return { x: q.x + dx * t - dy * bow + 3 * Math.sin(f / 9 + r.length * 3), y: q.y + dy * t + dx * bow + 3 * Math.cos(f / 11 + r.length), down: !!k.hold && f >= k.f - 2 && f < k.f + 6, hit: k.hold ? seg(f, k.f, k.f + 10) : 0 }; };
const cursor = (c: C, r: Role, f: number) => {
  const R = ROLES[r], a = where(r, f), b = where(r, f - 0.7), n = Math.hypot(a.x - b.x, a.y - b.y) > 10 ? 4 : 1; if (a.hit > 0 && a.hit < 1) { c.beginPath(); c.arc(a.x, a.y, 20 + 60 * outE(a.hit), 0, 7); c.strokeStyle = R.col; c.lineWidth = 8 * (1 - a.hit); c.stroke(); }
  for (let i = n - 1; i >= 0; i--) { const p = i ? where(r, f - i * 0.22) : a; c.save(); c.globalAlpha = i ? 0.22 : 1; c.translate(p.x, p.y); const k = a.down ? 0.86 : 1; c.scale(k, k); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 62); c.lineTo(16, 48); c.lineTo(28, 72); c.lineTo(40, 66); c.lineTo(28, 43); c.lineTo(48, 42); c.closePath(); c.fillStyle = R.col; c.strokeStyle = '#0C0908'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); c.fill();
    c.font = '800 36px CairoV'; const w = c.measureText(R.name).width + 40; fill(c, 44, 62, w, 58, 12, '#0C0908'); fill(c, 47, 65, w - 6, 52, 10, R.col); say(c, R.name, 44 + w / 2, 103, 36, R.ink, 800, 'center'); c.restore(); }
};

/** `lens` is the film's own camera distance over time, drawn on its track. */
export const paint = (c: C, f: number, lens: (f: number) => number) => {
  c.globalCompositeOperation = 'copy'; c.drawImage(base(), 0, 0); c.globalCompositeOperation = 'source-over'; const i = at(f + 5), P = POST[i], u = f - AT[i], g = Math.floor(f);
  // top bar
  (Object.keys(ROLES) as Role[]).forEach((r, k) => { c.beginPath(); c.arc(2480 + k * 46, 44, 26, 0, 7); c.fillStyle = Q.deep; c.fill(); c.beginPath(); c.arc(2480 + k * 46, 44, 22, 0, 7); c.fillStyle = ROLES[r].col; c.fill(); });
  fill(c, 2940, 16, 222, 56, 12, Q.red); say(c, 'تصدير', 3051, 56, 34, '#FFF', 800, 'center'); fill(c, 2776, 37, 136, 14, 7, '#3A322B'); fill(c, 2776, 37, 136 * (f / T.end), 14, 7, Q.red);
  // library: the piece in use
  const b = cell(P.pic); rr(c, b.x - 5, b.y - 5, b.w + 10, b.h + 10, 14); c.strokeStyle = ROLES.cut.col; c.lineWidth = 8; c.stroke();
  // curve, sliders, colours
  const v = cl(u - 1, 0, 30), sp = spring(v, 0.36, 0.42), px = PC.x + 40 + (v / 30) * 588, py = PC.y + 324 - sp * 185; c.fillStyle = '#FFF'; c.beginPath(); c.arc(px, py, 14, 0, 7); c.fill(); c.strokeStyle = '#8A7D6D'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, PC.y + 84); c.lineTo(px, PC.y + 324); c.stroke();
  const e = outE(seg(u, 0, 10)), vals: [string, number, string][] = [['المكان', mix(0.05, 0.5 + P.o[0] / 1080, e), `${Math.round(P.o[0] * e)}`], ['الحجم', mix(0.9, 0.55, sp), `${Math.round(mix(118, 100, sp))}%`], ['اللفة', mix(0.85, 0.5, sp), `${(8 * (1 - sp)).toFixed(1)}°`]]; vals.forEach(([t, k, s], j) => { const y = PC.y + 382 + j * 56; say(c, t, PC.x + PC.w - 28, y + 11, 31, Q.text, 600); fill(c, PC.x + 160, y - 4, 350, 8, 4, '#3A322B'); fill(c, PC.x + 160, y - 4, 350 * cl(k), 8, 4, Q.red); c.beginPath(); c.arc(PC.x + 160 + 350 * cl(k), y, 15, 0, 7); c.fillStyle = '#FFF'; c.fill(); say(c, s, PC.x + 28, y + 10, 27, Q.dim, 500, 'left', 'MonoV'); });
  const sw = swatch(Math.max(0, SW.indexOf(P.bg))); c.beginPath(); c.arc(sw[0], sw[1], 46, 0, 7); c.strokeStyle = ROLES.ink.col; c.lineWidth = 7; c.stroke();
  // log
  clip(c, { x: PG.x + 4, y: PG.y + 74, w: PG.w - 8, h: PG.h - 84 }, () => { const n = ACTS.filter((a) => a.f <= f).length, nw = n ? smooth(seg(f, ACTS[n - 1].f, ACTS[n - 1].f + 5)) : 1; for (let k = 0; k < 8; k++) { const a = ACTS[n - 1 - k]; if (!a) break; const y = PG.y + PG.h - 34 - (k - 1 + nw) * 58; c.globalAlpha = k ? 1 - k * 0.09 : nw; const R = ROLES[a.who]; c.font = '800 27px CairoV'; const w = 112; fill(c, PG.x + PG.w - 28 - w, y - 34, w, 46, 10, R.col); say(c, R.name, PG.x + PG.w - 28 - w / 2, y - 1, 27, R.ink, 800, 'center'); say(c, a.what, PG.x + PG.w - 160, y, 29, k ? Q.text : '#FFF', 500); say(c, tc(Math.max(0, a.f)).slice(3), PG.x + 28, y - 1, 23, Q.dim, 500, 'left', 'MonoV'); } c.globalAlpha = 1; });
  // code
  clip(c, { x: PK.x + 4, y: PK.y + 74, w: PK.w - 8, h: PK.h - 84 }, () => { const src = CODE[i], len = src.join('\n').length, dur = Math.min(END_OF(i) - AT[i] - 14, 70), chars = len * cl((u + 4) / dur); let k = 0, y = PK.y + 116, last = 0; const rows = src.map((l) => { const a = k; k += l.length + 1; return [l.slice(0, Math.max(0, Math.round(chars - a))), a < chars] as const; }); rows.forEach((r, j) => r[1] && (last = j)); const off = Math.max(0, last - 25) * 37; rows.forEach(([l, on], j) => { if (!on) return; const yy = y + j * 37 - off; if (j === last) { c.fillStyle = '#2C2520'; c.fillRect(PK.x + 4, yy - 27, PK.w - 8, 37); } say(c, String(j + 1 + i * 20), PK.x + 66, yy, 22, '#5E5448', 500, 'right', 'MonoV'); code(c, l, PK.x + 84, yy); if (j === last && g % 16 < 10) { c.font = '500 25px MonoV'; c.fillStyle = Q.red; c.fillRect(PK.x + 86 + c.measureText(l).width, yy - 25, 13, 32); } }); });
  // layers
  const L: [string, Role, number, string][] = [['كلمة: ' + P.big, 'move', 9, P.fg], ['بلوك: ' + P.block, 'text', 5, Q.red], ['قصاصة: ' + P.name, 'cut', 2, '#8C8473'], ['نقط الطباعة', 'ink', 0, '#6B5F52'], [P.sheet, 'ink', -5, P.bg]]; if (u >= P.ex.at) L.splice(1, 0, [P.ex.what, P.ex.who, P.ex.at, '#FFF']); let ly = PY.y + 84; L.forEach(([t, r, a, col]) => { const q = outE(seg(u, a, a + 9)); if (q <= 0) return; const hot = 1 - seg(u, a + 4, a + 20); c.globalAlpha = q; fill(c, PY.x + 18, ly, PY.w - 36, 64, 10, hot > 0.02 ? '#3B2A24' : '#29231F'); fill(c, PY.x + PY.w - 66, ly + 13, 36, 38, 6, col); say(c, t, PY.x + PY.w - 84, ly + 43, 29, Q.text, 600); c.beginPath(); c.arc(PY.x + 52, ly + 32, 10, 0, 7); c.fillStyle = ROLES[r].col; c.fill(); c.globalAlpha = 1; ly += 72 * q; });
  // timeline: what has been built so far
  const head = tx(f); clip(c, { x: TL.x, y: TL.y, w: Math.max(1, head - TL.x), h: TL.row * 6 }, () => {
    POST.forEach((p, k) => { if (AT[k] > f) return; const x = tx(AT[k]) + 2, w = tx(END_OF(k)) - tx(AT[k]) - 4, y = TL.y; fill(c, x, y + 4, w, 70, 8, p.bg); say(c, String(k + 1), x + w - 14, y + 50, 32, p.fg, 900); clip(c, { x, y, w: w - 40, h: 78 }, () => { c.font = '700 25px CairoV'; say(c, p.big, x + w - 46, y + 48, Math.min(25, (25 * (w - 54)) / c.measureText(p.big).width), p.fg, 700); }); fill(c, x, y + TL.row + 4, w, 70, 8, '#4A2A24'); thumb(c, p.pic, x + 8, y + TL.row + 8, 62); fill(c, x + 6, y + 2 * TL.row + 4, w * 0.45, 32, 6, '#A8841C'); fill(c, x + 14, y + 2 * TL.row + 41, w - 18, 32, 6, '#F5C431');
      for (const [h, s] of [[9, 20], [p.ex.at, 13]]) { const hx = tx(AT[k] + h), hy = y + 3 * TL.row + 38; c.fillStyle = s > 15 ? '#4C8DFF' : '#8FB6FF'; c.beginPath(); c.moveTo(hx, hy - s); c.lineTo(hx + s, hy); c.lineTo(hx, hy + s); c.lineTo(hx - s, hy); c.fill(); } });
    c.strokeStyle = '#F4EBD8'; c.lineWidth = 5; c.beginPath(); for (let k = 0; k <= f; k += 3) { const y = TL.y + 4 * TL.row + 66 - 54 * lens(k); if (k) c.lineTo(tx(k), y); else c.moveTo(tx(k), y); } c.stroke(); });
  c.globalAlpha = 0.45; c.fillStyle = Q.deep; c.fillRect(head, TL.y + 5 * TL.row, TL.x + TL.w - head, TL.row - 12); c.globalAlpha = 1; c.fillStyle = '#FFF'; c.fillRect(head - 2, TL.y - 8, 5, TL.row * 6); c.beginPath(); c.moveTo(head - 16, TL.y - 26); c.lineTo(head + 16, TL.y - 26); c.lineTo(head, TL.y - 2); c.fill(); say(c, tc(f), PT.x + 28, PT.y + 56, 38, '#FFF', 700, 'left', 'MonoV');
  // stage furniture and the piece being carried from the library
  rr(c, ST.x - 3, ST.y - 3, ST.w + 6, ST.h + 6, 4); c.strokeStyle = '#4A4038'; c.lineWidth = 6; c.stroke(); const d = u + 7, cp = where('cut', f); if (d >= 0 && u < 8 && i < 11) { const s = mix(118, P.o[2] * 0.96 * SAFE.k, outE(seg(d, 2, 14))), im = held.get(P.pic); if (im) { const w = (s * im.width) / im.height; c.save(); c.globalAlpha = 0.9 * (1 - seg(u, 4, 8)); c.translate(cp.x, cp.y); c.rotate(0.12 * Math.sin(d / 3)); c.drawImage(im, -w / 2, -s / 2, w, s); c.setLineDash([18, 12]); c.strokeStyle = '#FFF'; c.lineWidth = 5; c.strokeRect(-w / 2, -s / 2, w, s); c.restore(); } }
  if (u >= 3 && u < 16 && i < 11) { const a = st(P.b[0], P.b[1]), q = where('text', f); c.strokeStyle = ROLES.text.col; c.lineWidth = 5; c.setLineDash([16, 10]); c.strokeRect(Math.min(a[0], q.x), Math.min(a[1], q.y), Math.abs(a[0] - q.x), Math.abs(a[1] - q.y)); c.setLineDash([]); }
  (['lens', 'ink', 'eye', 'move', 'cut', 'text'] as Role[]).forEach((r) => cursor(c, r, f));
};
/** the cursors' layer alone, for the shots where the stage is the whole picture */
export const cursors = (c: C, f: number) => (['ink', 'eye', 'move', 'cut', 'text'] as Role[]).forEach((r) => cursor(c, r, f));
