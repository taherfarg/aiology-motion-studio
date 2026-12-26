import { cl, G, inE, K, kick, mix, mixC, outE, rnd, seg, smooth, spring, whip, Col } from './engine';
import { ltrack, T, track } from './time';
const PI = Math.PI;
/** a word rising behind its own mask, then leaving upward */
const rise = (f: number, at: number, i: number, size: number, out = 1e9, gap = 3) => { const u = outE(seg(f, at + i * gap, at + i * gap + 20)), o = inE(seg(f, out + i * 1.2, out + i * 1.2 + 11)); return u <= 0 || o >= 1 ? null : { dy: (1 - u) * size * 1.45 - o * size * 1.6 }; };
const slam = (f: number, at: number, from = 2.1) => { const u = f - at; return u < -4 ? null : { s: mix(from, 1, outE(seg(u, -4, 5))) + kick(f, at + 4, 0.05, 9), al: seg(u, -4, -1) }; };
/** a word on a solid block that wipes open */
const block = (g: G, t: string, xr: number, y: number, size: number, bg: Col, fg: Col, p: number, o = 0, w = 900) => { size = Math.min(size, (size * 850) / g.width(t, size, w)); const wd = g.width(t, size, w), pad = size * 0.24, W = wd + pad * 2, hh = size * 1.42; if (p <= 0 || o >= 1) return; const R = xr + pad - o * W, a = R - W * p + o * 0; g.rect((Math.min(xr + pad, a + W * p) + (a + 0)) / 2 - 0, y - size * 0.31, Math.max(0, W * p * (1 - o)), hh, size * 0.1, bg); g.text(t, xr, y + (1 - outE(cl(p * 1.25 - 0.25))) * size * 1.2, size, fg, { w, clip: [xr - wd - pad, y - size * 1.02, xr + pad - W * o, y + size * 0.4] }); };

/** short rays thrown out by a hit */
const burst = (g: G, f: number, at: number, x: number, y: number, rx: number, ry: number, c: Col, n = 14) => { const u = seg(f, at, at + 13); if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = ((i + 0.5 * rnd(i, 3)) / n) * PI * 2, e = outE(u), l = (60 + 90 * rnd(i, 8)) * (1 - u), k = 1 + 0.42 * e; g.push(); g.move(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); g.rz((Math.atan2(Math.sin(a) * ry, Math.cos(a) * rx) * 180) / PI); g.rect(l / 2, 0, l, 12 * (1 - u * 0.6), 6, c); g.pop(); } };

// ---------------------------------------------------------------- 1 the dare, 2 the reveal
const card = (g: G, a: string, b: string, o: { bg?: Col; fg?: Col; wash?: number; wcol?: Col } = {}) => {
  g.shadow(0, 0, 940, 384, 56, 0.34, 70, 40); g.rect(0, 0, 940, 384, 56, o.bg ?? K.white); if (o.wash) g.rect(0, 0, 940, 384, 56, o.wcol ?? K.mint, { clip: [470 - 944 * o.wash, -200, 480, 200] });
  g.icon('spark', 394, -116, 62, o.wash && o.wash > 0.15 ? K.ink : K.violet); g.text('إجابة AI', 350, -100, 46, K.ink, { w: 600, al: 0.62 }); g.text(a, 412, 24, 116, o.fg ?? K.ink, { w: 900 }); g.text(b, 412, 146, Math.min(106, (106 * 824) / g.width(b, 106, 900)), o.fg ?? K.ink, { w: 900 });
};
export const hook = (g: G, f: number) => {
  const tick = [T.c3, T.c2, T.c1].reduce((s, a) => s + kick(f, a, 1, 7), 0), hit = kick(f, 2, 1, 10) + kick(f, 9, 1, 10), rev = kick(f, T.rev, 1, 9), st = kick(f, T.lie + 18, 1, 12);
  const z = ltrack(f, [[0, 0.93], [14, 1.0, 1.6], [T.c3 - 3, 1.0], [T.c3 + 9, 1.05, 2], [T.c2 - 3, 1.06], [T.c2 + 8, 1.06, 2.4], [T.c1 - 3, 1.07], [T.c1 + 9, 0.94, 2.2], [T.rev - 4, 0.92], [T.rev + 9, 1.04, 2.2], [T.lie - 4, 1.06], [T.lie + 10, 1.05, 2.2], [T.lie + 40, 1.08], [T.conf + 1, 26, 2.6]]) + tick * 0.018;
  const y = track(f, [[0, 0], [T.c3 - 3, 0], [T.c3 + 9, -30, 2], [T.c2 - 3, -34], [T.c2 + 8, 330, 2.4], [T.c1 - 3, 334], [T.c1 + 9, 0, 2.2], [T.rev - 4, 0], [T.rev + 9, -40, 2.2], [T.lie - 4, -36], [T.lie + 10, 350, 2.2], [T.conf - 16, 356], [T.conf - 2, 380, 1.8]]), x = track(f, [[T.conf - 16, 0], [T.conf - 2, -190, 1.8]]);
  const ry = track(f, [[T.c3 - 3, 0], [T.c3 + 9, 9, 2], [T.c2 - 3, 7], [T.c2 + 8, -9, 2.4], [T.c1 - 3, -7], [T.c1 + 9, 0, 2.2], [T.rev - 4, 0], [T.rev + 9, 8, 2.2], [T.lie - 4, 5], [T.lie + 10, -7, 2.2], [T.lie + 34, -5], [T.conf - 10, 0, 1.6]]);
  g.bg('#FF7048', '#F2391A', 0, -300, 1700); g.cam(x + hit * 5, y + hit * 9 + rev * 10 + st * 16, z, track(f, [[T.c3 - 3, 0], [T.c3 + 9, 1.6, 2], [T.c2 + 8, -1.6, 2.4], [T.c1 + 9, 0, 2.2]]) + st * 0.7, ry, 0, 0);
  for (let i = 0; i < 6; i++) { const r = 240 + ((i * 260 + f * 3.2) % 1560); g.ring(0, 90, r, 3, -PI, PI, K.white, 0.2 * (1 - r / 1800)); }
  const hy = -640; g.line('واحدة فيهم', 480, hy, 164, K.white, (i) => ({ s: 1 + 0.35 * (1 - outE(seg(f, -8 + i * 2, 8 + i * 2))) }), { w: 900 }); g.line('كدب.', 480, hy + 214, 250, K.ink, () => ({ s: 1 + 0.7 * (1 - outE(seg(f, -4, 11))), al: seg(f, -5, -1) }), { w: 1000, res: 320 });
  // timer
  { const d = f < T.c2 ? 3 : f < T.c1 ? 2 : 1, s = spring(f - 10, 0.4, 0.3) * (1 - inE(seg(f, T.rev - 5, T.rev + 3))); if (s > 0.01 && f < T.rev + 4) { g.push(); g.move(-344, hy + 178); g.scale(0.9 * s * (1 + tick * 0.09)); g.circle(0, 0, 124, K.ink); g.ring(0, 0, 98, 15, -PI / 2, -PI / 2 + 2 * PI * (f < T.c3 ? 1 : 1 - seg(f, T.c3, T.rev - 2)), K.yellow); g.text(String(d), 0, 42, 124, K.white, { w: 900, align: 'c' }); g.pop(); } }
  // card one: strange but true
  const sA = spring(f + 5, 0.36, 0.3), sB = spring(f - 5, 0.36, 0.3), dimB = 0; void dimB; g.push(); g.move(0, -62, (1 - sA) * 900); g.rz(mix(-14, -1.4, sA)); g.rx((1 - sA) * 40); if (f > T.rev) g.scale(1 + 0.05 * kick(f, T.rev + 2, 1, 9)); { const wsh = outE(seg(f, T.rev, T.rev + 13)); card(g, 'الأخطبوط', 'عنده 3 قلوب', { wash: wsh }); const c = spring(f - T.rev - 5, 0.4, 0.45); if (c > 0) { g.push(); g.move(-378, -112); g.scale(c); g.circle(0, 0, 48, K.ink); g.icon('check', 0, 0, 68, K.mint); g.pop(); } for (let i = 0; i < 3; i++) { const h = spring(f - T.rev - 8 - i * 4, 0.42, 0.5), bt = 1 + 0.16 * Math.max(0, Math.sin((f - T.rev - i * 4) * 0.42)) ** 6; if (h > 0) g.icon('heart', -376 + i * 96, 2, 96 * h * bt, K.coral); } } g.pop();
  burst(g, f, T.rev + 4, -378, -174, 74, 74, K.white, 12);
  // card two: familiar and false
  if (sB > 0) { const sh = f > T.lie + 6 ? kick(f, T.lie + 18, 1, 12) : 0; g.push(); g.move(sh * 16, 356, (1 - sB) * 900); g.rz(mix(13, 1.2, sB) + sh * 1.4); g.rx((1 - sB) * -40); card(g, 'سور الصين', 'بيتشاف من القمر'); const k = outE(seg(f, T.lie + 5, T.lie + 15)); if (k > 0) g.rect(424 - 415 * k, 112, 830 * k, 20, 10, K.coral);
    const q = f - T.lie - 14; if (q > 0) { const s = mix(3.2, 1, outE(seg(q, 0, 6))); burst(g, f, T.lie + 18, -190, 26, 300, 190, K.ink, 14); g.push(); g.move(-190, 26, 60); g.rz(-9 * (1 - whip(seg(f, T.conf - 18, T.conf - 6), 2)) - 0); g.scale(s); g.shadow(0, 0, 470, 258, 26, 0.3 * seg(q, 3, 8), 50, 26); g.rect(0, 0, 470, 258, 26, K.violet, { al: seg(q, 0, 2) }); g.text('كدب', -4, 48, 196, K.white, { w: 1000, align: 'c', al: seg(q, 0, 2) * (1 - seg(f, T.conf - 13, T.conf - 7)) }); g.pop(); } g.pop(); }
};

// ---------------------------------------------------------------- 3 the same confidence
const dial = (g: G, x: number, y: number, r: number, v: number, c: Col, al = 1) => { const a0 = PI * 0.86, a1 = PI * 2.14, a = mix(a0, a1, v); g.push(); g.move(x, y); g.ring(0, 0, r, r * 0.2, a0, a1, K.white, 0.17 * al); g.ring(0, 0, r, r * 0.2, a0, Math.max(a0 + 0.001, Math.min(a, a1)), c, al); for (let i = 0; i <= 20; i++) { const q = mix(a0, a1, i / 20), on = i / 20 <= v + 0.01; g.push(); g.move(Math.cos(q) * r * 0.76, Math.sin(q) * r * 0.76); g.rz((q * 180) / PI); g.rect(0, 0, r * (i % 5 ? 0.06 : 0.12), r * 0.022, 4, K.white, { al: (on ? 0.95 : 0.3) * al }); g.pop(); } g.push(); g.rz((a * 180) / PI); g.rect(r * 0.3, 0, r * 0.78, r * 0.075, r * 0.04, K.white, { al }); g.pop(); g.circle(0, 0, r * 0.15, K.white, al); g.circle(0, 0, r * 0.065, K.violet, al); g.pop(); };
export const conf = (g: G, f: number) => {
  const u = f - T.conf, inn = outE(seg(u, -2, 20)); g.bg('#6E49FF', '#4420D0', 0, 0, 1500); g.cam(0, mix(0, 30, seg(f, T.conf, T.why)), mix(0.42, 1, inn) * (1 + 0.05 * seg(f, T.conf, T.why)) + kick(f, T.same + 6, 0.03, 10), 0);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 16; j++) g.circle((i - 4) * 132, (j - 7.5) * 132, 3.4, K.white, 0.16);
  g.line('والـ AI ممكن', 480, -600, 150, K.white, (i) => rise(f, T.conf + 2, i, 150, T.same - 10), { w: 800, mask: true }); g.line('يقولك الاتنين', 480, -424, 150, K.white, (i) => rise(f, T.conf + 9, i, 150, T.same - 8), { w: 800, mask: true });
  const v0 = spring(f - T.conf - 26, 0.2, 0.42), v = cl(v0 * 0.975, 0, 1.02) + (f > T.conf + 40 ? 0.012 * Math.sin(f * 1.9) + 0.008 * Math.sin(f * 3.1) : 0), m = whip(seg(f, T.same - 2, T.same + 14), 2.6), pop = spring(f - T.conf - 5, 0.3, 0.3), R = mix(222, 330, m) * pop, dx = 262 * (1 - m), dy = mix(20, -330 + 60, m); const gl = kick(f, T.same + 6, 0.05, 9);
  if (pop > 0) { dial(g, dx, dy, R * (1 + gl), v, K.mint); dial(g, -dx, dy, R * (1 + gl), v, m > 0.98 ? K.yellow : mixC(K.coral, K.yellow, m), 1); }
  const lab = (x: number, t: string, c: Col, ic: string, at: number) => { const s = spring(f - at, 0.36, 0.35) * (1 - inE(seg(f, T.same - 6, T.same + 3))); if (s <= 0.01) return; g.push(); g.move(x, 236); g.scale(s); const w = g.width(t, 62, 800) + 150; g.rect(0, 0, w, 112, 56, K.white); g.circle(w / 2 - 56, 0, 38, c); g.icon(ic, w / 2 - 56, 0, 52, K.ink); g.text(t, w / 2 - 112, 21, 62, K.ink, { w: 800 }); g.pop(); }; lab(262, '3 قلوب', K.mint, 'check', T.conf + 14); lab(-262, 'من القمر', K.coral, 'x', T.conf + 18);
  const wg = mix(200, 1000, smooth(seg(f, T.same + 6, T.same + 26))); g.line('بنفس', 0, 260, 292, K.white, (i) => rise(f, T.same + 4, i, 292), { w: wg, align: 'c', mask: true, res: 320 }); g.line('الثقة.', 0, 556, 292, K.yellow, (i) => rise(f, T.same + 9, i, 292), { w: wg, align: 'c', mask: true, res: 320 });
};

// ---------------------------------------------------------------- 4 why?
export const why = (g: G, f: number) => {
  const S = 440, wL = g.width('ليه', S, 1000), wQ = g.width('؟', S, 1000), all = wL + wQ + 14, xr = all / 2, base = 120, d = g.probe('؟', 1000, 'dot'), qx = xr - wL - 14 - wQ, px = qx + d.x * S, py = base + d.y * S; const go = whip(seg(f, T.how - 17, T.how + 3), 2.6), z = Math.exp(mix(0, Math.log(44), go)) * mix(1.5, 1, outE(seg(f, T.why - 4, T.why + 12))) * (1 + 0.04 * seg(f, T.why, T.how));
  g.bg('#FFD54A', '#FFB800', 0, -200, 1500); const k = whip(seg(f, T.how - 18, T.how - 4), 2); g.cam(px * k, py * k, z, -5 * (1 - outE(seg(f, T.why - 4, T.why + 14))) + kick(f, T.why + 3, 1.2, 10));
  for (let r = -4; r <= 4; r++) { if (!r) continue; const e = outE(seg(f, T.why + 2 + Math.abs(r) * 2, T.why + 20 + Math.abs(r) * 2)); g.text('ليه؟', all / 2 + (r % 2 ? 1 : -1) * (40 + (f - T.why) * 2.4), base + r * 330 * e, S, K.night, { w: 1000, res: 320, stroke: 4, al: 0.26 * e }); }
  g.text('ليه', xr, base, S, K.night, { w: 1000, res: 640 }); g.text('؟', qx + wQ, base, S, K.night, { w: 1000, res: 640 });
};

// ---------------------------------------------------------------- 5 it does not look things up, it fills in
export const SZ = 70, WT = 800, SENT = 'سور الصين بيتشاف من القمر', ODD = 'سور الصين مابيتشافش من القمر'; const WORDS = ['الفضا', 'الهرم', 'الطيارة', 'بعيد', 'البحر'];
const lay = (g: G) => { const ws = SENT.split(' '), sp = g.space(SZ, WT), w = ws.map((q) => g.width(q, SZ, WT)), all = w.reduce((a, b) => a + b, 0) + sp * 4; let R = all / 2; return ws.map((q, i) => { const o = { q, r: R, w: w[i] }; R -= w[i] + sp; return o; }); };
export const how = (g: G, f: number) => {
  g.bg('#33208A', '#140B31', 0, 60, 1400); const hit = kick(f, T.stop, 1, 9), lk = kick(f, T.lock, 1, 9); g.cam(hit * 14, lk * 8, mix(0.6, 1, outE(seg(f, T.how - 3, T.how + 14))) * (1 + 0.035 * seg(f, T.how, T.fill)) + lk * 0.03);
  for (let i = 0; i < 26; i++) { const y = -1000 + ((i * 83 + f * 0.8) % 2000); g.rect((rnd(i) - 0.5) * 1100, y, 60 + rnd(i, 2) * 240, 5, 2, K.lav, { al: 0.1 }); }
  const O = T.fill - 6; g.line('مش بيدوّر', 480, -500, 178, (i) => (i ? K.white : K.coral), (i) => rise(f, T.how + 1, i, 178, O), { w: 900, mask: true }); g.line('على الحقيقة.', 480, -290, 178, K.white, (i) => rise(f, T.how + 8, i, 178, O), { w: 900, mask: true });
  g.line('بيكمّل', 480, -500, 210, K.yellow, (i) => rise(f, T.fill + 2, i, 210, T.wall - 15), { w: 1000, mask: true }); g.line('بالكلمة اللي', 480, -290, 138, K.white, (i) => rise(f, T.lock - 4, i, 128, T.wall - 14), { w: 800, mask: true }); g.line('شكلها صح.', 480, -120, 138, K.white, (i) => rise(f, T.lock + 4, i, 128, T.wall - 13), { w: 800, mask: true });
  // a search field that never gets used becomes the line the sentence is written on
  const p = spring(f - T.how - 5, 0.32, 0.25), c = whip(seg(f, T.stop + 6, T.stop + 20), 2.2), yy = mix(30, 190, c), hh = mix(184, 8, c), ww = 940 * p; if (p > 0) { if (c < 0.9) g.shadow(0, yy, ww, hh, hh / 2, 0.4 * (1 - c), 60, 30); g.rect(0, yy, ww, hh, hh / 2, mixC(K.white, K.lav, c), { al: 1 - outE(seg(f, T.wall - 8, T.wall)) }); }
  if (f < T.stop + 14 && p > 0.4) { const a = seg(p, 0.6, 1) * (1 - seg(f, T.stop + 4, T.stop + 9)), txt = 'الحقيقة فين؟', n = Math.floor(seg(f, T.how + 14, T.how + 28) * txt.split(' ').length + 0.01), sweep = Math.sin(seg(f, T.how + 20, T.stop - 2) * PI * 2) * 40, fall = Math.max(0, f - T.stop - 1); if (n) g.text(txt.split(' ').slice(0, n).join(' '), 300, 54, 76, K.ink, { w: 600, al: a * 0.85 }); g.push(); g.move(374 - sweep * 0.4, 30 + sweep * 0.3 + fall * fall * 2.4, 40); g.rz(fall * 13); g.icon('lens', 0, 0, 112, K.violet); g.pop(); const x = spring(f - T.stop, 0.5, 0.4); if (x > 0) { g.push(); g.move(-372, 30); g.scale(x * (1 - c)); g.circle(0, 0, 56, K.coral); g.icon('x', 0, 0, 72, K.white); g.pop(); } }
  // the sentence and its reel
  { const L4 = lay(g)[4]; burst(g, f, T.lock, L4.r - L4.w / 2, 120, 130, 86, K.coral, 14); }
  const L = lay(g), by = 150; L.slice(0, 4).forEach((o, i) => { const e = outE(seg(f, T.fill - 2 + i * 3.4, T.fill + 14 + i * 3.4)); if (e > 0) g.text(o.q, o.r, by + (1 - e) * 110, SZ, K.white, { w: WT, res: 170, clip: [-600, by - 90, 600, by + 34] }); });
  const s = L[4], b = spring(f - T.fill - 14, 0.4, 0.3), off = 1 - whip(seg(f, T.wall - 10, T.wall - 1), 2), cx = s.r - s.w / 2; if (b > 0) { const n = 15, q = f < T.fill + 18 ? 0 : (n + 0.35 * Math.exp(-Math.max(0, f - T.lock + 7) * 0.4)) * outE(seg(f, T.fill + 18, T.lock)) ** 1.25, sc0 = b * (1 + 0.16 * lk), on = seg(f, T.lock - 1, T.lock + 2) * off, bw = s.w + 46, bh = 132; g.push(); g.move(cx, by - 30, 30); g.scale(sc0 * off + (1 - off)); if (off > 0.01) { g.rect(0, 0, bw, bh, 26, K.yellow, { stroke: 8, al: off }); g.rect(0, 0, bw, bh, 26, K.coral, { al: on }); } for (let i = 0; i <= n; i++) { const dy = (i - q) * 128; if (Math.abs(dy) > 150) continue; const t = i === n ? 'القمر' : WORDS[i % 5], fs = Math.min(SZ, (SZ * (s.w + 14)) / g.width(t, SZ, WT)); g.text(t, i === n ? s.w / 2 : g.width(t, fs, WT) / 2, 30 + dy, fs, K.white, { w: WT, res: 170, al: i === 0 && q === 0 ? 0 : 1, clip: [-bw / 2, -bh / 2 + 4, bw / 2, bh / 2 - 4] }); } g.pop(); }
  const nt = seg(f, T.lock + 6, T.lock + 14) * (1 - seg(f, T.wall - 14, T.wall - 6)); g.text('مثال للتوضيح', 0, 330, 44, K.lav, { w: 600, align: 'c', al: 0.8 * nt });
};

// ---------------------------------------------------------------- 6 a wall of repetition, one true line in it
const AT: [number, number] = [22, 1], ROW = 158;
export const wall = (g: G, f: number) => {
  const box = g.pair(SENT, ODD, WT), cw = box.w * SZ + 40, tx = AT[1] * cw, ty = AT[0] * ROW + 120, out = [[T.wall - 1, 1], [T.wall + 34, 0.082, 2], [T.dive - 6, 0.066], [T.dive + 20, 0.98, 2.3], [T.turn + 8, 1.03]] as [number, number, number?][]; const z = ltrack(f, out), k = whip(seg(f, T.dive - 14, T.dive + 9), 2.2), tilt = smooth(seg(f, T.wall + 4, T.wall + 34)) * (1 - whip(seg(f, T.dive - 4, T.dive + 18), 2));
  g.bg('#33208A', '#140B31', 0, 60, 1400); g.cam(tx * k, mix(120, ty, k), z, mix(0, -16, tilt), 0, mix(0, 30, tilt), mix(120, 0, k)); g.push(); g.move(0, 120); g.wall(SENT, ODD, SZ, WT, [cw, ROW], AT, 27000 * seg(f, T.wall + 1, T.wall + 40) ** 2.2, mix(1, 1.7, tilt), '#CDBBFF', K.mint, 26000, seg(f, T.true - 2, T.true + 6)); for (let i = 0; i < 2; i++) { const u = seg(f, T.true + 8 + i * 11, T.true + 30 + i * 11); if (u > 0 && u < 1) g.ring(AT[1] * cw, AT[0] * ROW, 500 + 2500 * outE(u), 110 * (1 - u), -PI, PI, K.mint, 1 - u); } g.pop();
  g.cam(0, 0, 1); const o1 = inE(seg(f, T.true - 10, T.true)), o2 = inE(seg(f, T.dive - 4, T.dive + 6)), p = (a: number) => outE(seg(f, a, a + 15)); block(g, 'اتكررت', 470, -290, 224, K.coral, K.white, p(T.wall + 12), o1, 1000); block(g, 'كتير.', 470, 40, 224, K.coral, K.white, p(T.wall + 18), o1, 1000); block(g, 'والصح؟', 470, -290, 224, K.mint, K.ink, p(T.true), o2, 1000); block(g, 'مدفون وسطها.', 470, -54, 128, K.white, K.ink, p(T.true + 10), o2, 900);
};

// ---------------------------------------------------------------- 7 it is not lying, it is guessing
export const turn = (g: G, f: number) => {
  g.bg('#FF7048', '#F2391A', 0, -200, 1600); const fl = kick(f, T.flip + 9, 1, 10); g.cam(0, fl * 14, 0.97 + 0.09 * seg(f, T.turn, T.ask) + fl * 0.03, kick(f, T.flip + 9, 0.8, 10));
  for (let i = 0; i < 7; i++) { const r = 200 + ((i * 250 + f * 5) % 1750); g.ring(0, 0, r, 4, -PI, PI, K.white, 0.26 * (1 - r / 1950) * (1 - seg(f, T.flip, T.flip + 14))); }
  const e = outE(seg(f, T.flip + 6, T.flip + 34)); if (e > 0) for (let r = -5; r <= 5; r++) if (r) g.text('بيخمّن.', g.width('بيخمّن.', 270, 1000) / 2 + (r % 2 ? 1 : -1) * (f - T.flip - 24) * 2.6, 150 + r * 270 * e, 270, K.white, { w: 1000, res: 320, stroke: 4, al: 0.34 * e * (1 - Math.abs(r) / 7) });
  const a1 = outE(seg(f, T.turn - 1, T.turn + 16)), a2 = outE(seg(f, T.turn + 7, T.turn + 24)), flip = (at: number, y: number, A: () => void, B: () => void) => { const u = whip(seg(f, at, at + 14), 1.9), over = kick(f, at + 13, 9, 10); g.push(); g.move(0, y); g.rx(u < 0.5 ? u * 180 : u * 180 - 180 + over); (u < 0.5 ? A : B)(); g.pop(); };
  burst(g, f, T.flip + 9, 0, 90, 520, 230, K.white, 22);
  flip(T.flip - 3, -238, () => g.line('هو مش', 0, 74 + (1 - a1) * 300, 214, K.white, (i) => (i || f > T.turn + 3 ? {} : {}), { w: 900, align: 'c' }), () => g.line('هو بس', 0, 74, 214, K.white, () => ({}), { w: 900, align: 'c' }));
  flip(T.flip, 90, () => g.line('بيكدب.', 0, 118 + (1 - a2) * 420, 300, K.ink, () => ({}), { w: 1000, align: 'c', res: 400 }), () => { const w = g.width('بيخمّن.', 262, 1000); g.shadow(0, 0, w + 90, 372, 40, 0.3, 60, 30); g.rect(0, 0, w + 90, 372, 40, K.white); g.line('بيخمّن.', 0, 74, 262, K.ink, () => ({}), { w: 1000, align: 'c', res: 400 }); });
};
export const stopAt = (g: G) => { const w = g.width('بيخمّن.', 262, 1000); return { x: (-w / 2 + 28) * 1.06, y: (90 + 74 - 26) * 1.06 }; };

// ---------------------------------------------------------------- 8 ask for the source, 9 open it
export const ASK = { x: 0, y: 70, z: 1 };
const CHIP = { x: -130, y: 372, w: 600, h: 150 };
export const ask = (g: G, f: number) => {
  g.bg('#DCCFFF', '#B9A2FF', 0, -300, 1700); const cz = whip(seg(f, T.link - 6, T.link + 14), 2), clk = kick(f, T.click, 1, 8); g.cam(ASK.x * cz, ASK.y * cz, mix(1, ASK.z, cz) * (1 + 0.02 * seg(f, T.ask, T.click)) - clk * 0.02);
  g.line('قبل ما تصدّق:', 466, -610, 124, K.ink, (i) => rise(f, T.ask + 4, i, 124), { w: 700, mask: true }); g.line('اسأله عن المصدر.', 466, -440, 140, K.violet, (i) => rise(f, T.ask + 11, i, 140), { w: 1000, mask: true });
  const pop = (at: number, x: number, y: number, w: number, h: number, bg: Col, tail: 1 | -1, inner: () => void) => { const s = spring(f - at, 0.36, 0.3); if (s <= 0) return; g.push(); g.move(x + (tail * w) / 2, y + h / 2); g.scale(s); g.rz((1 - s) * tail * 10); g.move((-tail * w) / 2, -h / 2); g.shadow(0, 0, w, h, 52, 0.2, 46, 22); g.rect(0, 0, w, h, 52, bg); g.rect((tail * (w - 52)) / 2, (h - 52) / 2, 52, 52, 10, bg); inner(); g.pop(); };
  pop(T.ask + 14, -60, -190, 840, 236, K.white, -1, () => { g.icon('spark', 356, -60, 50, K.violet); g.text('إجابة AI', 322, -44, 42, K.ink, { w: 600, al: 0.6 }); g.text(SENT, 384, 62, 57, K.ink, { w: 800 }); });
  pop(T.q, 256, 60, 420, 168, K.ink, 1, () => g.text('المصدر؟', 0, 32, 96, K.white, { w: 900, align: 'c' }));
  const dots = f < T.link; pop(T.q + 14, dots ? -370 : -130, dots ? 262 : 320, dots ? 220 : 700, dots ? 130 : 246, K.white, -1, () => { if (dots) for (let i = 0; i < 3; i++) g.circle((i - 1) * 46, -16 * Math.max(0, Math.sin(f * 0.42 - i * 0.8)), 13, K.violet); });
  if (!dots) { const s = spring(f - T.link, 0.36, 0.25); g.push(); g.move(CHIP.x, 320); g.scale(mix(0.86, 1, s) * (1 - 0.05 * seg(f, T.click - 2, T.click + 1) * (1 - seg(f, T.click + 2, T.click + 6)))); g.text('اتفضل:', 312, -40, 60, K.ink, { w: 600, al: 0.75 }); g.rect(0, 46, CHIP.w, 116, 30, '#ECE5FF'); g.icon('link', 246, 46, 86, K.violet); g.text('رابط المصدر', 186, 66, 72, K.violet, { w: 900 }); g.rect(186 - g.width('رابط المصدر', 72, 900) / 2, 88, g.width('رابط المصدر', 72, 900), 5, 2, K.violet); g.pop(); }
  const m = whip(seg(f, T.link + 2, T.click - 4), 2), mx = mix(560, -200, m), my = mix(860, 402, m) - Math.sin(m * PI) * 60, prs = 1 - 0.16 * seg(f, T.click - 3, T.click) * (1 - seg(f, T.click + 1, T.click + 5)); if (f > T.link) { const r = seg(f, T.click, T.click + 12); if (r > 0) g.ring(mx - 16, my - 30, 20 + 130 * outE(r), 12 * (1 - r), -PI, PI, K.coral, 1 - r); g.push(); g.move(mx, my); g.scale(prs); g.icon('arrow', 0, 10, 156, K.ink, 0.18); g.icon('arrow', 0, 0, 150, K.white); g.icon('arrowIn', 0, 0, 142, K.ink); g.pop(); }
};
export const CHIPBOX = CHIP;
export const gone = (g: G, f: number) => {
  g.bg('#FFFFFF', '#E9E2FF', 0, -100, 1600); const h = kick(f, T.nf + 12, 1, 12), z = mix(0.5, 1, outE(seg(f, T.nf, T.nf + 14))) * (0.97 + 0.08 * seg(f, T.nf, T.trust)); g.cam(h * 10, h * 12 + 14 * seg(f, T.nf, T.trust), z + h * 0.02, h * 0.8);
  g.rect(0, -905, 1400, 250, 0, '#E4DBFF'); for (let i = 0; i < 3; i++) g.circle(-440 + i * 48, -836, 14, [K.coral, K.yellow, K.mint][i]); g.rect(90, -836, 760, 62, 31, K.white); g.icon('link', 424, -836, 44, K.violet, 0.7);
  const at = T.nf + 8, gl = f > at + 4 ? Math.max(0, 1 - (f - at - 4) / 16) + (f > T.open - 4 && f < T.open + 6 ? 0.8 : [T.open + 20, T.open + 34, T.open + 46].some((a) => f >= a && f < a + 5) ? 0.3 : 0) : 0, S = 560, by = 20, s = slam(f, at, 2.4); if (s) { g.push(); g.move(0, by - 190); g.scale(s.s); const n = 9; for (let i = 0; i < n; i++) { const y0 = -420 + (i * 640) / n, dx = gl > 0 && rnd(i, Math.floor(f / 2)) > 0.45 ? (rnd(i + 3, Math.floor(f / 2)) - 0.5) * 190 * gl : 0, cp: [number, number, number, number] = [-900, y0 - 0.2, 900, y0 + 640 / n + 0.2]; if (gl > 0 && dx) { g.push(); g.move(dx * 1.5, 0); g.text('404', 0, 190, S, K.mint, { w: 1000, align: 'c', al: 0.8 * s.al, clip: cp }); g.pop(); g.push(); g.move(-dx * 0.7, 0); g.text('404', 0, 190, S, K.coral, { w: 1000, align: 'c', al: 0.8 * s.al, clip: cp }); g.pop(); } g.push(); g.move(dx, 0); g.text('404', 0, 190, S, K.violet, { w: 1000, align: 'c', al: s.al, clip: cp }); g.pop(); } g.pop(); }
  g.line('الصفحة مش موجودة', 0, 200, 108, K.ink, (i) => rise(f, at + 8, i, 108), { w: 800, align: 'c', mask: true });
  const p = (a: number) => outE(seg(f, a, a + 15)); block(g, 'حتى المصدر…', 470, 410, 128, K.ink, K.white, p(T.open), 0, 800); block(g, 'افتحه بنفسك.', 470, 622, 150, K.coral, K.white, p(T.open + 8), 0, 1000);
};

// ---------------------------------------------------------------- 10 the point, 11 the mark
export const trust = (g: G, f: number) => {
  g.bg('#6E49FF', '#4420D0', 0, -200, 1500); g.cam(0, 0, 1 + 0.05 * seg(f, T.trust, T.mark) + kick(f, T.trust + 12, 0.025, 10));
  for (let i = 0; i < 7; i++) { const r = 180 + ((i * 240 + f * 2.6) % 1680); g.ring(0, -240, r, 3, -PI, PI, K.white, 0.16 * (1 - r / 1900)); }
  g.line('صدّق', 480, -380, 330, K.white, (i) => rise(f, T.trust + 1, i, 330), { w: 1000, mask: true, res: 400 }); g.line('عينك.', 480, -40, 330, K.yellow, (i) => rise(f, T.trust + 7, i, 330), { w: 1000, mask: true, res: 400 });
  const u = seg(f, T.sag + 10, T.sag + 34), sag = u * u * (3 - 2 * u), a = rise(f, T.sag - 10, 0, 236); if (a) { g.push(); g.move(480, 330 + sag * 26); g.rz(-3.5 * sag - kick(f, T.sag + 34, 1, 10)); g.line('مش ثقته.', 0, 0, 196, mixC(K.white, K.lav, sag), (i) => rise(f, T.sag - 10, i, 196), { w: mix(1000, 200, sag), mask: true, res: 320 }); g.pop(); }
};
export const MS = 236;
export const markBox = (g: G) => { const a = g.width('AI', MS, 1000), all = g.width('AIOLOGY', MS, 1000), o = g.probe('O', 1000, 'hole'); return { x: -all / 2 + a + o.x * MS, y: 40 + o.y * MS, w: o.w * MS, h: o.h * MS, all }; };
export const mark = (g: G, f: number, inside: () => void) => {
  const b = markBox(g), k = whip(seg(f, T.mark - 6, T.mark + 26), 2.3), z = Math.exp(mix(Math.log(1900 / b.w), 0, k)), q = smooth(k), cx = b.x - (b.x * q) / z, cy = b.y - (b.y * q) / z; g.bg(K.white); g.cam(cx, cy, z); g.text('AIOLOGY', b.all / 2, 40, MS, K.ink, { w: 1000, res: 640 }); const X = (b.x - cx) * z, Y = (b.y - cy) * z; g.mask = { x: X, y: Y, w: b.w * z + 1.5, h: b.h * z + 1.5, r: b.w * z * 0.5 }; if (k < 0.985) inside(); else g.bg('#6E49FF', '#4420D0', 0, -200, 1500); g.mask = null;
  g.cam(0, 0, 1); g.line('الذكاء الاصطناعي ببساطة', 0, 196, 74, K.ink, (i) => rise(f, T.mark + 26, i, 74), { w: 700, align: 'c', mask: true });
};
