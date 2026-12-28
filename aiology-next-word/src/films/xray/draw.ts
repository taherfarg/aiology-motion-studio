// The film. Every instant: the ground and the big words, then the scan laid over them (so words show through things), then the signs.
import * as THREE from 'three';
import { cl, G, kick, mix, outE, Post, rnd, seg, smooth, spring, whip } from '../lie/engine';
import { at, Cam, Kit, M4, Mesh, Print, Ray, v3, V } from './ray';
import { holding, watch } from './body';
import { phone } from './phone';
import * as O from './things';
import * as I from './ink';
import { gear } from './geo';
import { m as MAT } from './stuff';
import { A, FIVE, T } from './time';
import { fitK } from '../fit';
import { beam, C, fit, lock, shake, sign, words, X as RX } from './type';

const PI = Math.PI, rad = (d: number) => (d * PI) / 180, INKY = [0, 0.5, 3.4, 0], DARK = [0, 0.6, 3.6, 0];
let g: G, x: Ray; const M: Record<string, Mesh> = {}, P: Record<string, Print> = {}; let TH: V[], BAG: WebGLTexture, WORDS: Record<string, { p: Print; w: number }> = {}, MARK: { mesh: Mesh; w: number };
const print = (c: HTMLCanvasElement) => x.print(c);
const setup = (scale: number) => {
  g = new G(document.createElement('canvas'), scale); x = new Ray(g); g.font = 'Alm'; const h = holding(); TH = h.T; M.hand = x.mesh(h.k); M.phone = x.mesh(phone()); M.watch = x.mesh(watch(new Kit(), at())); M.wheel = x.mesh(new Kit().add(gear(1, 22, 0.14, 0.12, 0.16, 5), MAT.steel)); M.cog = x.mesh(new Kit().add(gear(1, 16, 0.5, 0.16, 0.2, 5), MAT.thinsteel));
  for (const n of ['padlock', 'keyring', 'passport', 'card', 'files', 'stick', 'pills', 'headphones', 'umbrella', 'camera', 'charger', 'glasses', 'coins', 'suitcase', 'toggle', 'stopwatch', 'belt', 'flap', 'spring1'] as const) M[n] = x.mesh(O[n]()); M.shirt = x.mesh(O.shirt()); M.shirt2 = x.mesh(O.shirt(24, 27, 4)); M.key = x.mesh(O.key());
  P.pass = print(I.passportPage()); P.cover = print(I.passportCover()); P.card = print(I.cardFace()); P.label = print(I.label()); P.traces = print(I.traces()); P.secret = print(I.secret()); [0, 1, 2, 3].forEach((i) => { P['page' + i] = print(I.page(i)); });
  for (const w of ['سري']) { const q = I.word(w); WORDS[w] = { p: print(q.c), w: q.w }; } const L = I.letters('AIOLOGY', 1000, 'CairoV', 5, 1.5, 0.09, MAT.thinsteel); MARK = { mesh: x.mesh(L.k), w: L.w };
  BAG = x.keep(56, 84, 5, 900, () => { pack(at(), { shut: 1, hot: () => 1 }); });
  g.font = 'CairoV'; const e = 5, all = g.width('AIOLOGY', e, 1000), hole = g.probe('O', 1000, 'hole'); COGS.push(...[2, 4].map((n) => 'AIOLOGY'.slice(0, n)).map((s, i): [number, number, number, number] => [-all / 2 + g.width(s, e, 1000) + hole.x * e, -hole.y * e, (Math.min(hole.w, hole.h) / 2) * e * 0.92, i ? -1 : 1])); g.font = 'Alm';
};

// ---------------------------------------------------------------- the bag and what is in it
/** hot things, in the order the film finds them */
const HOT: [string, M4][] = [['padlock', at(-10.5, -15, 6, 0, 0, 16, 0.95)], ['passport', at(9.5, 9.5, 7, 0, 0, -11)], ['card', at(-8.2, 8, 8, 0, 0, 19)], ['files', at(0.5, -3.5, -6.5, 0, 0, 4, 0.98)], ['pills', at(12.2, -9.5, 5, 0, 0, -20, 0.95)]];
const pack = (m: M4, o: { shut?: number; hot?: (i: number) => number; out?: (i: number) => M4 | null; soft?: number; sway?: number; handle?: number; shell?: number; ig?: number } = {}) => {
  const q = o.soft ?? 1, W = o.sway ?? 0, on = (a: M4, k = 1) => m.clone().multiply(at(0, 0, 0, 0, 0, W * k)).multiply(a), d = (n: string, a: M4, k = 1) => x.draw(M[n], on(a, k), { gain: q });
  if ((o.shut ?? 0) > 0) x.draw(M.suitcase, m, { gain: (o.shut ?? 0) * (o.shell ?? 1), joints: [at(), at(0, (o.handle ?? 0) * 26, 0)] });
  d('shirt', at(-3, -9, -7, 0, 0, 3), 0.2); d('shirt2', at(4, 9, -5, 0, 0, 187), 0.2); d('umbrella', at(-15.6, 1, 1, 0, 30, 2)); d('camera', at(7.5, 19.5, 2, 0, 0, 6), 0.5); d('headphones', at(-5, 15.5, 4, 0, 20, -8, 0.86), 1.2); d('keyring', at(3.6, 1.0, 8, 0, 0, -30, 0.95), 1.6); d('charger', at(10.5, -19.5, 6, 0, 0, 84, 0.86), 0.8); d('glasses', at(2, -21.8, 8, 0, 12, 8), 1.1); d('coins', at(-1, -14, 9), 0.7);
  HOT.forEach(([n, a], i) => { const e = o.out?.(i); if (e === null) return; const M0 = e ? m.clone().multiply(e).multiply(a) : on(a, 0.6); item(n, M0, { alert: o.hot?.(i) ?? 0, gain: o.ig ?? 1 }, -1); });
};
/** draw one of the five with what is printed on it. u: its own clock (frames), or -1 when it only lies there */
const item = (n: string, m: M4, k: { alert?: number; gain?: number }, u: number) => {
  const S = (p: Print, w: number, h: number, a: M4, den: number[]) => x.stamp(p, w, h, m.clone().multiply(a), den, k);
  if (n === 'padlock') { const pr = u < 0 ? 0 : outE(seg(u, 7, 16)), tw = u < 0 ? 0 : smooth(seg(u, 18, 24)), up = u < 0 ? 0 : spring(u - 25, 0.5, 0.45), T1 = at(0, up * 1.15, 0).multiply(at(-1.75, 0, 0)).multiply(at(0, 0, 0, 0, up * 34, 0)).multiply(at(1.75, 0, 0)), plug = at(0, 0, 0, 0, tw * 90, 0), J = [at(), T1, plug]; for (let i = 0; i < 5; i++) J.push(at(u < 0 ? 0 : 0.13 * smooth(seg(u, 9 + i * 1.1, 12 + i * 1.1)) * (0.5 + rnd(i, 3)), 0, 0)); x.draw(M.padlock, m, { ...k, joints: J }); if (u >= 0) x.draw(M.key, m.clone().multiply(plug).multiply(at(0, mix(-15, -3.55, pr), 0, 0, 0, 180)), k); return; }
  if (n === 'passport') { const op = u < 0 ? 0 : outE(seg(u, 7, 26)), h = (d: number, z: number) => at(-4.5, 0, z).multiply(at(0, 0, 0, 0, -d, 0)).multiply(at(4.5, 0, -z)), J = [at(), h(op * 158, 0.2), h(op * 6, 0.1)]; x.draw(M.passport, m, { ...k, joints: J }); S(P.cover, 9, 12.6, J[1].clone().multiply(at(0, 0, 0.26)), [0.1, 0.25, 0.6, 0]); S(P.pass, 8.7, 12.3, J[2].clone().multiply(at(0, 0, 0.17)), u < 0 ? [0, 0.3, 0.9, 0] : INKY); return; }
  if (n === 'card') { x.draw(M.card, m, k); S(P.card, 8.56, 5.4, at(0, 0, 0.09), INKY); return; }
  if (n === 'files') { const J = [at()]; for (let i = 0; i < 4; i++) { const e = u < 0 ? 0 : outE(seg(u, 9 + i * 2, 24 + i * 2)); J.push(at((i - 1.5) * 5.6 * e, (1.5 - Math.abs(i - 1.5)) * 1.6 * e, i * 3.4 * e, 0, 0, -(i - 1.5) * 9 * e)); } x.draw(M.files, m, { ...k, joints: J }); for (let i = 0; i < 4; i++) S(P['page' + i], 18.6, 25.6, J[i + 1].clone().multiply(at(0, -1, i * 0.1 - 0.04)), [0.05, 0.2, 0.95, 0]); return; }
  if (n === 'pills') { x.draw(M.pills, m, k); S(P.label, 4.3, 4.6, at(0, -1.0, 2.62), u < 0 ? [0, 0.2, 0.8, 0] : DARK); }
};
const orbit = (t: V, yaw: number, pitch: number, d: number): V => v3(t.x + d * Math.sin(rad(yaw)) * Math.cos(rad(pitch)), t.y + d * Math.sin(rad(pitch)), t.z + d * Math.cos(rad(yaw)) * Math.cos(rad(pitch)));
const bagX = (t: number) => 118 * (1 - outE(seg(t, A.bag - 8, A.bag + 44)));

// ---------------------------------------------------------------- 1: a hand, a phone, a sentence that should not be there
const chats = new Map<number, Print>(); const TAPS = Array.from({ length: 13 }, (_, i) => 9 + i * 4.6);
const hand = (t: number, m: M4, typed: boolean, o: { gain?: number } = {}) => {
  let tap = 0, side = 0; if (typed) TAPS.forEach((a, i) => { tap += Math.exp(-(((t - a) / 1.25) ** 2)); const w = seg(t, a - 4.2, a - 1.2); side = mix(side, rnd(i, 8) * 2 - 1, smooth(w)); }); const near = 5 * (1 - tap), R = (p: V, rx: number, rz: number) => at(p.x, p.y, p.z).multiply(at(0, 0, 0, rx, 0, rz)).multiply(at(-p.x, -p.y, -p.z)), J1 = R(TH[1], -near * 0.6, side * 5 - 2), J2 = J1.clone().multiply(R(TH[2], -near * 1.1, side * 5));
  x.draw(M.hand, m, { joints: [at(), J1, J2], gain: o.gain });
};
const act1 = (t: number) => {
  const bx = mix(250, -760, smooth(seg(t, -7, 17))), D = mix(47, 44, smooth(seg(t, 0, 60))) - 3.5 * outE(seg(t, 63, 76)), yaw = mix(-19, 9, smooth(seg(t, -10, 80))), tg = v3(0.1, 1.9, 0), hot = smooth(seg(t, 64, 69)), [sx, sy] = shake(t, 66, 12), out = whip(seg(t, 78, 96), 2);
  const F = fit(g, 'متكتبهاش للـ AI', 200), head = (c1: string, c2: string) => { g.text('5 حاجات', RX, -640, 236, c1, { w: 800 }); g.text('متكتبهاش للـ AI', RX, -640 + F * 1.28, F, c2, { w: 800 }); };
  g.cam(-sx, -sy, 1 + 0.16 * (1 - outE(seg(t, -3, 10)))); g.bg('#FFFFFF', '#E9EEF3', 0, 0, 1300); head(C.ink, C.ink); const cam: Cam = { p: orbit(tg, yaw + out * 34, 3, D), t: tg.clone().add(v3(out * 26, 0, 0)), fov: 32 }; x.begin(cam); const ph = at(0, 0, 0.35); hand(t, at(), true); x.draw(M.phone, ph, { gain: mix(1, 0.72, seg(t, 14, 30)) }); x.stamp(P.traces, 3.1, 11.2, ph.clone().multiply(at(-1.65, 1.0, 0.2)), [0, 0.5, 1.2, 0]);
  const n = Math.max(0, Math.min(37, Math.floor((t - 6) * 0.68))); if (n > 0) { const get = (k: number) => { let p = chats.get(k); if (!p) { p = print(k < 0 ? I.chatPass() : I.chat(k)); chats.set(k, p); } return p; }; x.stamp(get(n), 6.5, 14.2, ph.clone().multiply(at(0, 0, 0.44)), [0, 0.7, 4.2, 0]); if (n >= 23) x.stamp(get(-1), 6.5, 14.2, ph.clone().multiply(at(0, 0, 0.46)), [0, 0.7 * (1 - hot), 4.2 * (1 - hot), 9 * hot]); }
  x.end({ solid: true, beam: { a: 0, at: bx }, side: -1 });
  if (bx < 560) { g.mask = { x: bx + 1500, y: 0, w: 3000, h: 4000, r: 0 }; g.bg('#0B1220', C.night, 0, 200, 1200); g.rect(0, 0, 1400, 2300, 0, '#0B1220', { c2: C.night }); head(C.sign, C.white); g.mask = null; x.end({ neg: true, beam: { a: 0, at: bx }, side: 1 }); }
  if (bx > -700 && bx < 700) beam(g, bx, '#FF5A3C');
  if (t > 62 && t < 96) { const p0 = x.px(v3(-2.6, 2.15, 0.85)), p1 = x.px(v3(3.1, -1.75, 0.85)); lock(g, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 18, Math.abs(p1[0] - p0[0]) + 40, Math.abs(p1[1] - p0[1]) + 10, t - 65, C.red, 'ممنوع', 17); }
};

// ---------------------------------------------------------------- 2: the message is a suitcase
const flaps = (t: number) => { for (let i = 0; i < 8; i++) { const z = -19.6 + i * 5.6, dl = Math.abs(i - 3.5) * 0.7, bx0 = bagX(t - dl), X0 = 31, inn = smooth(seg(X0 - (bx0 - 19), 0, 16)) * (1 - smooth(seg(X0 - (bx0 + 19), -5, 1))); let free = 0; for (let q = A.bag; q < t; q++) if (bagX(q - dl) + 19 < X0 && bagX(q - 1 - dl) + 19 >= X0) free = q; const u = t - free, sw = free ? 62 * Math.exp(-u / 13) * Math.cos(u * 0.36) : 74 * inn; x.draw(M.flap, at(X0, 52, z, 0, 0, 0).multiply(at(0, 0, 0, 0, 0, -sw)).multiply(at(0, 0, 0, 0, 90, 0))); } };
/** one move, across the join, from the whole bag to the padlock at the bottom of it */
const dip = (t: number) => whip(seg(t, 157, 186), 2);
const act2 = (t: number) => {
  const u = t - A.bag, wipe = mix(660, -760, smooth(seg(u, -11, 6))), bx = bagX(t), dive = dip(t), D = mix(mix(196, 184, seg(u, 0, 80)), 42, dive), yaw = mix(mix(37, 24, smooth(seg(u, 0, 84))), -22, dive), tg = v3(mix(2, -10.5, dive), mix(9, -14.6, dive), 6 * dive), sway = -5.5 * Math.exp(-Math.max(0, u - 22) / 11) * Math.sin(Math.max(0, u - 22) * 0.42);
  g.mask = { x: wipe + 1500, y: 0, w: 3000, h: 4000, r: 0 }; g.cam(...shake(t, A.bag + 51, 9), 1); g.rect(0, 0, 1500, 2300, 0, '#FFFFFF', { c2: '#E6ECF2' }); words(g, 'رسالتك', RX, -610, 230, C.ink, u - 6, { out: 64 }); words(g, 'زي الشنطة.', RX, -610 + 214, fit(g, 'زي الشنطة.', 215), C.ink, u - 21, { out: 52 }); g.mask = null;
  x.begin({ p: orbit(tg, yaw, mix(9, 6, dive), D), t: tg, fov: 32, win: [6, 30, 900, 901] }); const m = at(bx, 0, 0, 0, 0, 0); pack(m, { shut: 1, sway, hot: (i) => 0.95 * smooth(seg(u, 50 + i * 1.5, 55 + i * 1.5)) }); x.draw(M.belt, at(((t * 0) % 5.6), -36.6, 0), { gain: 0.8 }); if (dive < 0.6) flaps(t); x.end({ side: 1, beam: { a: 0, at: wipe } });
  if (wipe > -700) beam(g, wipe, '#FF5A3C'); sign(g, 'تعالى نفتّشها', RX, 562, 92, u - 40, { out: 33 });
};

// ---------------------------------------------------------------- 3: five things
type Five = { n: string; p: V; r: [number, number, number]; D: number; yaw: number; pitch: number; big: string; sub: string; box: [number, number, number, number]; dy: number };
const F5: Five[] = [
  { n: 'padlock', p: v3(0, 0, 0), r: [0, 0, 0], D: 41, yaw: -20, pitch: 6, big: 'كلمة السر', sub: 'ولا أكواد التأكيد', box: [0, -20, 560, 960], dy: 0.4 },
  { n: 'passport', p: v3(44, -8, -6), r: [0, 0, -4], D: 44, yaw: 10, pitch: 5, big: 'رقم البطاقة', sub: 'ولا صورة الباسبور', box: [0, 10, 700, 940], dy: 1.4 },
  { n: 'card', p: v3(84, 12, 6), r: [0, 0, 9], D: 31, yaw: -12, pitch: 4, big: 'رقم الكارت', sub: 'ولا الـ 3 أرقام اللي ورا', box: [0, 6, 850, 640], dy: 0.6 },
  { n: 'files', p: v3(136, -8, -10), r: [0, 0, 0], D: 121, yaw: 12, pitch: 5, big: 'أسرار الشغل', sub: 'عقود، مرتبات، كود الشركة', box: [0, 30, 830, 960], dy: 3.5 },
  { n: 'pills', p: v3(180, 8, 4), r: [0, 0, 8], D: 34, yaw: -14, pitch: 7, big: 'تقاريرك الطبية', sub: 'لو عليها اسمك', box: [0, 0, 620, 900], dy: 0.4 },
];
const EXTRA: [string, M4][] = [['shirt', at(8, -6, -26, 0, 0, 14, 1.2)], ['keyring', at(20, 9, 4, 0, 20, 30, 1.3)], ['headphones', at(24, -14, -12, 0, 30, 12)], ['glasses', at(63, 1, 9, 0, 20, -14, 1.2)], ['umbrella', at(60, 6, -20, 0, 0, 62)], ['shirt2', at(62, 0, -34, 0, 0, -10, 1.3)], ['coins', at(68, 20, 2, 0, 0, 0, 1.2)], ['camera', at(108, 14, -6, 0, 24, -10, 1.3)], ['charger', at(104, -10, 6, 0, 0, 40)], ['shirt', at(112, 0, -40, 0, 0, 30, 1.4)], ['stick', at(161, 6, 10, 0, 30, 40, 1.4)], ['headphones', at(196, -10, -18, 0, -20, 20, 0.9)], ['keyring', at(163, -12, 2, 0, 0, -20, 1.2)], ['shirt2', at(186, 2, -30, 0, 0, 8, 1.2)], ['umbrella', at(-14, 10, -24, 0, 0, -50)], ['coins', at(-13, -11, -8)]];
/** what lies round each of them: name, offset, turn, scale */
const ROUND: [string, number, number, number, number, number][][] = [
  [['keyring', 5.6, -7.6, -9, 24, 0.9], ['coins', -5.4, -9.4, -8, 0, 0.8], ['charger', -6.8, 6.4, -14, 40, 0.8], ['glasses', 5.6, 8.6, -12, -30, 0.7]],
  [['camera', -7.6, -12.2, -16, 14, 0.8], ['stick', 6.4, 10.6, -8, 40, 1.0], ['umbrella', 7.6, -6, -20, 24, 0.7], ['coins', 6.2, -10.4, -8, 0, 0.7]],
  [['headphones', -4.6, -10.8, -16, -16, 0.8], ['glasses', 5.2, 9.0, -10, 14, 0.9], ['stopwatch', 6.6, -11.4, -12, 10, 0.6], ['charger', -6.6, 8.6, -14, -30, 0.8]],
  [['camera', 0.4, -11.8, -16, -12, 0.55], ['headphones', -6.2, 8.8, -18, 18, 0.55], ['keyring', -7.0, -8.6, -8, -20, 0.6], ['glasses', 5.4, -9.8, -8, 20, 0.6]],
  [['stopwatch', -7.2, 4.4, -14, -14, 0.6], ['coins', 5.8, 8.6, -10, 0, 0.8], ['keyring', 6.4, -8.4, -10, 34, 0.9], ['camera', -7.4, -8.8, -18, 20, 0.7]],
];
const act3 = (t: number) => {
  const start0 = t < A.five + 10 ? 1 - dip(t) : 0;
  const i = Math.max(0, Math.min(4, Math.floor((t + 7 - A.five) / 60))), q = F5[i], u = t - FIVE[i], k = i ? whip(seg(u, -7, 9), 2.1) : 1, pose = (j: number) => { const s = F5[j], v = t - FIVE[j], e = v / 60; return { tg: s.p.clone().add(v3(0, s.dy, 0)), D: s.D * mix(1.06, 0.97, e), yaw: s.yaw * mix(1.25, 0.35, e), pitch: s.pitch }; }, a = pose(Math.max(0, i - 1)), b = pose(i), D = mix(a.D, b.D, k) * (1 + 0.5 * Math.sin(PI * k) * (i ? 1 : 0) * 0.5), tg = a.tg.lerp(b.tg, k), leave = i === 4 ? whip(seg(u, 50, 64), 2) : 0, yaw = mix(mix(a.yaw, b.yaw, k) + leave * 40, 24, start0), start = i === 0 ? 1 - dip(t) : 0; if (start > 0) tg.add(v3(12.5 * start, 24 * start, -6 * start));
  const hit = shake(t, FIVE[i] + 27, 13), hot = smooth(seg(u, 25, 30)); g.cam(hit[0], hit[1], 1 + 0.02 * kick(t, FIVE[i] + 8, 1, 8)); g.bg('#FFFFFF', '#E6ECF2', 0, 0, 1350);
  const bs = fit(g, q.big, 270); words(g, q.big, RX, -590, bs, C.ink, u - 4, { out: 49, hit: true, len: 8 });
  x.begin({ p: orbit(tg, yaw, mix(a.pitch, b.pitch, k), mix(D, 185, start)), t: tg, fov: 32, roll: (1 - Math.abs(2 * k - 1)) * (i % 2 ? -5 : 5), win: [mix(D * 0.18, 6, start), mix(D * 0.42, 30, start), D + 26 + 600 * start, D + 70 + 600 * start] });
  const left = 1 - smooth(seg(t, A.five - 8, A.five + 3)); if (left > 0.01) pack(at(10.5, 15, -6), { shut: 1, shell: left, soft: left, ig: left, hot: () => 0.95, out: (e) => (e ? at() : null) });
  EXTRA.forEach(([n, m], j) => x.draw(M[n], m.clone().multiply(at(0, 0, 0, 0, Math.sin(t / 40 + j) * 5, Math.sin(t / 50 + j * 2) * 3)), { gain: 0.5 * (1 - left) }));
  F5.forEach((s, j) => { if (Math.abs(j - i) > 1) return; const z = s.D / 44; ROUND[j].forEach(([n, dx, dy, dz, r, sc]) => x.draw(M[n], at(s.p.x + dx * z, s.p.y + s.dy + dy * z, s.p.z + dz * z, 0, Math.sin(t / 34 + dx) * 8, r + Math.sin(t / 45 + dy) * 4, sc * z), { gain: 0.62 * (1 - left) })); });
  F5.forEach((s, j) => { const v = t - FIVE[j]; if (Math.abs(j - i) > 1) return; const e = outE(seg(v, -7, 14)), spin = s.n === 'card' ? -360 * (1 - outE(seg(v, 0, 26))) : s.n === 'pills' ? 200 * (1 - outE(seg(v, -4, 24))) : 0, bob = s.n === 'pills' ? 9 * (1 - spring(v + 4, 0.34, 0.5)) : 0; item(s.n, at(s.p.x, s.p.y + bob, s.p.z).multiply(at(0, 0, 0, s.r[0], s.r[1] + spin + Math.sin(v / 22) * 3, s.r[2] + (j ? 0 : 16 * start) + (s.n === 'pills' ? 14 * (1 - spring(v, 0.3, 0.6)) : 0))), { alert: j === i ? Math.max(hot * 0.92, j ? 0 : 0.95 * (1 - smooth(seg(v, -4, 6)))) : j < i ? 0.92 : 0 }, Math.max(0, v)); if (s.n === 'files') { const w = outE(seg(v, 12, 30)); x.draw(M.stick, at(s.p.x + mix(30, 13, w), s.p.y - 12.5, s.p.z + 16, 10, 20 + 40 * (1 - w), -24, 1.5), { alert: j === i ? hot * 0.92 : 0 }); if (v > 22) x.stamp(P.secret, 15, 7.5, at(s.p.x - 1, s.p.y - 6, s.p.z + 14, 0, 0, -13, mix(1.8, 1, outE(seg(v, 22, 29)))), [0, 0, 0, 3.2 * cl((v - 22) / 2)]); } });
  x.end(); if (i < 5) lock(g, q.box[0], q.box[1], q.box[2], q.box[3], u - 26, C.red, 'ممنوع', 25); if (u > -2) { sign(g, q.sub, RX, 576, Math.min(74, (74 * 640) / g.width(q.sub, 74)), u - 15, { num: String(i + 1), out: 37 }); }
};

// ---------------------------------------------------------------- 4: why. The same bag, kept, looked at, learned from
const COLS = 27, ROWS = 31, CW = 50, CH = 74; let AIM: Float32Array | null = null;
const mask = () => { if (AIM) return AIM; const k = document.createElement('canvas'); k.width = COLS * 8; k.height = ROWS * 8 * (CH / CW); const c = k.getContext('2d', { willReadFrequently: true })!; c.fillStyle = '#000'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#fff'; c.font = '800 146px Alm'; c.textAlign = 'center'; c.direction = 'ltr'; const big = 'AI', q = fitK(big, (s) => c.measureText(s).width); c.font = `800 ${146 * q}px Alm`; if (/[\u0600-\u06ff]/.test(big)) c.direction = 'rtl'; c.fillText(big, 103, 250); const d = c.getImageData(0, 0, k.width, k.height).data; AIM = new Float32Array(COLS * ROWS); for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { let s = 0; const x0 = q * 8, y0 = Math.round((r * 8 * CH) / CW), h = Math.round((8 * CH) / CW); for (let y = 0; y < h; y++) for (let z = 0; z < 8; z++) s += d[((Math.min(k.height - 1, y0 + y)) * k.width + x0 + z) * 4] / 255; AIM[r * COLS + q] = cl((s / (8 * h) - 0.3) / 0.35); } return AIM; };
const act4 = (t: number) => {
  const u = t - A.why, W = mask(), zo = u < 105 ? mix(210, 330, smooth(seg(u, 0, 105))) * mix(0.55, 1, outE(seg(u, -2, 14))) : u < 150 ? 420 : 420 * (3560 / 420) ** whip(seg(u, 148, 196), 1.7), cx = mix(0, 0, 0), form = smooth(seg(u, 158, 186)), [sx, sy] = shake(t, A.why + 45, 10), rev = u >= 105 && u < 152;
  g.cam(-sx, -sy, 1); g.bg('#0A1322', C.night, 0, 150, 1300); const big = (s: string, y: number, size: number, a: number, o: number | undefined, c: string = C.white) => words(g, s, RX, y, fit(g, s, size), c, u - a, { out: o, beam: C.sign });
  x.begin({ p: v3(cx, 0, zo), t: v3(cx, 0, 0), fov: 32 }); const hh = zo * Math.tan(rad(16)) + CH, hw = hh * 0.5625 + CW; for (let r = 0; r < ROWS; r++) { const y = ((ROWS - 1) / 2 - r) * CH; if (Math.abs(y) > hh) continue; const go = (r % 2 ? 1 : -1) * (u < 150 ? u * 1.7 + 14 : mix(150 * 1.7 + 14, Math.round((150 * 1.7 + 14) / CW) * CW, smooth(seg(u, 150, 172)))); for (let q = -8; q < COLS + 8; q++) { const X = (q - (COLS - 1) / 2) * CW + (go % CW), sh = Math.trunc(go / CW); if (Math.abs(X) > hw) continue; const id = q - sh, on = q >= 0 && q < COLS ? W[r * COLS + q] : 0, far = seg(zo, 900, 2600), gn = mix(rev ? 0.22 : 0.85, mix(0.13, 1.75, on), form) * mix(1, 0.9 + 0.35 * rnd(id, r), far); x.scan(BAG, 56, 84, at(X, y, 0, 0, 0, 0), { gain: gn, red: mix(1, mix(0.4, 0, on), form) }); } } x.end({ neg: true, dim: 1, edge: 0.4 });
  if (rev) { const v = u - 105, sl = 1 - outE(seg(v, -2, 13)), aw = inn(seg(v, 38, 47)); g.rect(0, 0, 1200, 2100, 0, C.night, { al: 0.72 * (1 - aw) }); const tg = v3(0, 1.4, 0); x.begin({ p: orbit(tg, mix(20, 6, seg(v, 0, 45)), 4, mix(46, 43, seg(v, 0, 45))), t: tg, fov: 32 }); const m = at(sl * 26 + aw * 30, -sl * 16 + mix(0, 0.4, seg(v, 0, 45)), 0, 0, 0, sl * -24).multiply(new THREE.Matrix4().makeScale(-1, 1, 1)), ph = at(sl * 26 + aw * 30, -sl * 16, 0.35, 0, 0, sl * -24); hand(t, m, false); const wr = at(5.6, -10.6, -0.6, 0, -8, -26, 1.02); x.draw(M.watch, m.clone().multiply(new THREE.Matrix4().makeScale(-1, 1, 1)).multiply(wr)); [[-0.55, -0.5, 0.78, 1], [0.62, -0.35, 0.52, -1.5], [0.35, 0.62, 0.62, 1.26], [-0.62, 0.62, 0.42, -1.86]].forEach(([a, b, s, w]) => x.draw(M.wheel, m.clone().multiply(new THREE.Matrix4().makeScale(-1, 1, 1)).multiply(wr).multiply(at(a, b, 0, 0, 0, t * 3 * w, s)))); x.draw(M.phone, ph, { gain: 0.6 }); let p = chats.get(37); if (!p) { p = print(I.chat(37)); chats.set(37, p); } let e = chats.get(-1); if (!e) { e = print(I.chatPass()); chats.set(-1, e); } x.stamp(p, 6.5, 14.2, ph.clone().multiply(at(0, 0, 0.44)), [0, 0.7, 4.2, 0]); x.stamp(e, 6.5, 14.2, ph.clone().multiply(at(0, 0, 0.46)), [0, 0, 0, 7]); x.end({ neg: true }); }
  g.rect(0, -800, 1500, 860, 0, C.night, { al: 0.95, blur: 170 }); 
  if (u < 47) { const k = 1 + 0.12 * (1 - outE(seg(u, -2, 9))); g.rect(0, 0, 1300, 2200, 0, C.night, { al: 0.62 * (1 - seg(u, 38, 45)) }); g.push(); g.scale(k); const s = 520; words(g, 'ليه؟', RX - 20, 150, s, C.sign, u + 1, { out: 38, beam: C.white, len: 7 }); g.pop(); }
  big('كلامك ممكن', -650, 176, 45, 57); big('يتخزّن.', -430, 232, 54, 48, C.sign); big('وممكن حد', -650, 176, 105, 42); big('يراجعه.', -430, 232, 113, 34, C.sign); big('ويتدرّب عليه', -650, fit(g, 'ويتدرّب عليه', 176), 151, 50); big('موديل جديد.', -430, fit(g, 'موديل جديد.', 200), 160, 42, C.sign);
  sign(g, 'حسب الشركة وإعداداتك', RX, 594, 54, u - 58, { bg: C.white, out: 145 });
};
const inn = (q: number) => q * q * q;

// ---------------------------------------------------------------- 5: what to do
const act5 = (t: number) => {
  const u = t - A.how; g.cam(0, 0, 1); g.bg('#FFFFFF', '#E6ECF2', 0, 0, 1350); const step = (n: string, a: number, l1: string, l2: string, out: number) => { const v = u - a; if (v < -1) return; const s1 = fit(g, l1, 200), s2 = fit(g, l2, 200); if (n) { const q = outE(seg(v, 0, 8)) * (1 - outE(seg(v, out, out + 5))); if (q > 0.01) { g.push(); g.move(RX - 62, -788); g.scale(q); g.rect(0, 0, 124, 124, 14, C.ink); g.text(n, g.width(n, 100) / 2, 36, 100, C.sign, { w: 800 }); g.pop(); } } words(g, l1, RX, -560, s1, C.ink, v - 2, { out: out - 2 }); words(g, l2, RX, -560 + s1 * 0.5 + s2 * 0.72, s2, C.ink, v - 8, { out: out - 8 }); };
  if (u < 97) { const push = whip(seg(u, 84, 97), 2), D = mix(205, 196, seg(u, 0, 90)), tg = v3(push * 120, 11, 0); step('1', 0, 'شيل الأسماء', 'والأرقام', 84); x.begin({ p: orbit(tg, mix(-22, -8, smooth(seg(u, -6, 90))), 6, D), t: tg, fov: 32 }); pack(at(0, -1.5, 0, 0, 0, 0, 0.92), { shut: 1, hot: () => 1, handle: 0, sway: 2.4 * Math.exp(-Math.max(0, u - 22) / 10) * Math.sin(Math.max(0, u - 22) * 0.5), out: (i) => { const v = u - 20 - i * 3.2; if (v < 0) return at(); if (v > 26) return null; const e = v / 26, d = [-1, 1, -1, 0.35, 1][i]; return at(d * 66 * e, 6 * v - 0.13 * v * v * 0.6, 26 * e, 0, d * 90 * e, d * -110 * e); } }); x.end();
    { const v = u - 40, p = outE(seg(v, 0, 12)) * (1 - outE(seg(u, 84, 93))); if (p > 0.01) { const w = 900, h = 300, cy = 470 + (1 - p) * 700, cx = -30; g.shadow(cx, cy, w, h, 26, 0.2, 60, 30); g.rect(cx, cy, w, h, 26, '#FFFFFF'); g.rect(cx, cy, w, h, 26, C.ink, { stroke: 7 }); const row = (a: string, bad: string, good: string, y: number, at0: number) => { const s = 84, r = cx + w / 2 - 44, aw = g.width(a, s), bw = g.width(bad, s), gw = g.width(good, s * 0.92), q = seg(v, at0, at0 + 5), z = outE(seg(v, at0 + 7, at0 + 15)), bx = r - aw - 26; g.text(a, r, y, s, C.ink, { w: 800 }); if (z < 1) { g.text(bad, bx, y, s, C.red, { w: 800, al: 1 - z }); g.rect(bx - (bw * q) / 2, y - s * 0.27, bw * q + 14, 12, 0, C.red, { al: 1 - z }); } if (z > 0) { const W0 = (gw + 48) * z; g.rect(bx - W0 / 2, y - s * 0.28, W0, s * 1.24, 12, C.sign); g.text(good, bx - 24, y, s * 0.92, C.ink, { w: 800, clip: [bx - W0, y - s, bx, y + s] }); } }; row('أنا', 'أحمد علي', 'الاسم', cy - 34, 10); row('ورقمي', '0100000000', 'الرقم', cy + 98, 17); } } }
  if (u > 82 && u < 157) { const v = u - 90, inQ = 1 - whip(seg(v, -8, 7), 2), out = whip(seg(v, 54, 67), 2), kn = spring(v - 19, 0.42, 0.42), D = mix(58, 54, seg(v, 0, 60)), tg = v3(-inQ * 44, 1.3 - out * 48, 0), kx = mix(4.6, -4.6, kn); step('2', 90, 'اقفل التدريب', 'من الإعدادات', 53); x.begin({ p: orbit(tg, mix(-24, 12, smooth(seg(v, -8, 62))), 12, D * 1.12), t: tg, fov: 32 }); const al = 1 - smooth(seg(v, 18, 24)); x.draw(M.toggle, at(), { joints: [at(), at(kx, 0, 0)], alert: 0.75 * al }); [-2.2, 2.2].forEach((y) => { const a = kx + 1.2, b = 6.4, c = -6.4, d = kx - 1.2; x.draw(M.spring1, at((a + b) / 2, y, 0.2).multiply(new THREE.Matrix4().makeScale(Math.max(0.3, b - a), 1, 1)), { alert: 0.75 * al }); x.draw(M.spring1, at((c + d) / 2, y, 0.2).multiply(new THREE.Matrix4().makeScale(Math.max(0.3, d - c), 1, 1)), { alert: 0.75 * al }); }); x.end(); if (v > 26) { const q = outE(seg(v, 26, 35)) * (1 - seg(v, 53, 57)); g.text('في ChatGPT اسمها:', RX, 508, 54, C.ink, { w: 800, al: q }); } sign(g, 'Improve the model for everyone', RX, 592, 50, v - 29, { out: 25 }); }
  if (u > 143) { const v = u - 150, inQ = 1 - whip(seg(v, -8, 7), 2), D = mix(54, 50.5, seg(v, 0, 60)), tg = v3(0, 3.3 + inQ * 44, 0); step('3', 150, 'موضوع حساس؟', 'شات مؤقت.', 54); x.begin({ p: orbit(tg, mix(26, -10, smooth(seg(v, -8, 62))), 7, D), t: tg, fov: 32 }); const a = t * 5, J = [at()]; O.TRAIN.forEach(([X0, Y0, , , , w]) => J.push(at(X0, Y0, 0, 0, 0, a * w))); J.push(at(1.7, -2.6, -0.2, 0, 0, 150 * Math.sin(t * 0.55)), at(0, 0, 0, 0, 0, -mix(0, 330, smooth(seg(v, 6, 56)))), at(0, -0.35 * Math.exp(-(((v - 5) / 2) ** 2)), 0)); x.draw(M.stopwatch, at(0, 0, 0, 0, 0, Math.sin(v / 9) * 3), { joints: J }); x.end(); sign(g, 'مش للتدريب، وبيتمسح بعد مدة', RX, 576, 60, v - 24, { out: 30 }); }
};

// ---------------------------------------------------------------- 6: through, 7: the mark
const act6 = (t: number) => {
  const u = t - A.pass, [sx, sy] = shake(t, A.pass + 15, 11), X0 = u < 40 ? 100 * (1 - outE(seg(u, -8, 20))) : -150 * inn(seg(u, 52, 78)); g.cam(-sx, -sy, 1); const go = smooth(seg(u, 13, 17)); g.bg('#FFFFFF', '#E6ECF2', 0, 0, 1350); if (go > 0) { g.rect(0, 0, 1300, 2200, 0, C.go, { al: go }); } const s = fit(g, 'عدّي.', 420); words(g, 'عدّي.', RX, -470, s, C.white, u - 14, { beam: C.sign, hit: true, len: 7 });
  const tg = v3(0, 8, 0); x.begin({ p: orbit(tg, mix(28, 14, smooth(seg(u, -8, 70))), 8, 196), t: tg, fov: 32 }); pack(at(X0, 0, 0), { shut: 1, out: () => null, sway: -4 * Math.exp(-Math.max(0, u - 6) / 11) * Math.sin(Math.max(0, u - 6) * 0.42), handle: outE(seg(u, 26, 44)) }); x.draw(M.belt, at(0, -36.6, 0), { gain: 0.8 }); x.end(); sign(g, 'ابعتها للي بيحكي للـ AI كل حاجة', RX, 576, 62, u - 28, { bg: C.ink, c: C.white });
};
const act7 = (t: number) => {
  const u = t - A.mark, w = mix(700, -700, smooth(seg(u, -9, 8))), solid = mix(620, -640, smooth(seg(u, 22, 42))), k = 1; g.mask = { x: w + 1500, y: 0, w: 3000, h: 4000, r: 0 }; g.cam(0, 0, k); g.rect(0, 0, 1500, 2300, 0, '#FFFFFF'); g.mask = null; const S = 880, D = (MARK.w * 1080) / S / (2 * Math.tan(rad(16)) * 0.5625), yaw = 38 * (1 - outE(seg(u, -6, 40))), cy = -1.1, ex = -30;
  const cxW = (-ex * MARK.w) / S; if (u < 46) { x.begin({ p: orbit(v3(cxW, cy, 0), yaw, 0, D), t: v3(cxW, cy, 0), fov: 32 }); x.draw(MARK.mesh, at()); COGS.forEach(([a, b, r, s]) => x.draw(M.cog, at(a, b, 0, 0, 0, u * 5 * s, r), { gain: 1 })); x.end({ side: u < 9 ? 1 : 0, beam: { a: 0, at: u < 9 ? w : -9999 } }); }
  if (u > 20) { g.mask = { x: solid + 1500, y: 0, w: 3000, h: 4000, r: 0 }; g.rect(0, 0, 1500, 2300, 0, '#FFFFFF'); g.font = 'CairoV'; const sz = (S / MARK.w) * 5, wd = g.width('AIOLOGY', sz, 1000); g.text('AIOLOGY', ex + wd / 2, (cy * S) / MARK.w, sz, C.ink, { w: 1000, res: 640 }); g.font = 'Alm'; g.mask = null; if (solid > -620) beam(g, solid, '#FF5A3C'); }
  if (w > -650) beam(g, w, '#FF5A3C'); g.font = 'CairoV'; words(g, 'الذكاء الاصطناعي ببساطة', ex + g.width('الذكاء الاصطناعي ببساطة', 78, 700) / 2, 176, 78, C.ink, u - 40, { w: 700, len: 14 }); g.font = 'Alm';
};
const COGS: [number, number, number, number][] = [];

// ---------------------------------------------------------------- the shutter
const hal = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const instant = (t: number) => { g.font = 'Alm'; if (t < A.bag + 6) act1(t); if (t >= A.bag - 11 && t < A.five - 7.5) act2(t); if (t >= A.five - 7.5 && t < A.why - 2.5) act3(t); if (t >= A.why - 2.5 && t < A.how - 0.5) act4(t); if (t >= A.how - 0.5 && t < A.pass - 0.5) act5(t); if (t >= A.pass - 0.5 && t < A.mark + 8) act6(t); if (t >= A.mark - 9) act7(t); };
const FAST: [number, number][] = [[0, 18], [76, 108], [156, 190], ...FIVE.slice(1).map((a) => [a - 8, a + 12] as [number, number]), [468, 492], [582, 600], [620, 690], [700, 730], [768, 790], [832, 850], [896, 920], [950, 985]];
export const samples = (f: number) => (f >= A.mark + 62 ? 6 : FAST.some(([a, b]) => f >= a && f < b) ? 14 : 8);
export const frame = (out: CanvasRenderingContext2D, f: number, n = samples(f), scale = 1) => {
  if (!g) setup(scale); n = Math.min(n, samples(f)); g.begin(); for (let i = 0; i < n; i++) { g.open(hal(i + 1, 2) - 0.5, hal(i + 1, 3) - 0.5, 0, 0); instant(Math.min(T.end - 1, Math.max(0, f + 0.5 * ((i + 0.5) / n - 0.5)))); g.close(1 / n); }
  const hits = [66, ...FIVE.map((a) => a + 27), A.why, A.pass + 15].reduce((a, b) => a + Math.abs(kick(f, b, 1, 6)), 0); g.end({ ca: 0.03 * Math.min(1, hits), grain: 0.035 } as Post, f); out.drawImage(g.k, 0, 0, 1080, 1920);
};
