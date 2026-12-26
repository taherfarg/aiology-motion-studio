import { cl, G, H, kick, outE, seg, W, whip } from './engine';
import { ASK, ask, CHIPBOX, conf, gone, hook, how, mark, stopAt, trust, turn, wall, why } from './scenes';
import { T } from './time';
const push = (g: G, f: number, at: number, len: number, a: () => void, b: () => void, dir = 1) => { const u = whip(seg(f, at, at + len), 2.4), y = dir * (1 - u) * H; void a; g.mask = { x: 0, y, w: W + 4, h: H + 4, r: 0 }; b(); g.mask = null; };
/** One instant. */
const at = (g: G, f: number) => {
  if (f < T.conf) return hook(g, f);
  if (f < T.why - 9) return conf(g, f);
  if (f < T.how) { if (f < T.why + 6) { conf(g, f); const r = 2300 * whip(seg(f, T.why - 9, T.why + 6), 1.8); g.mask = { x: 0, y: -270, w: r, h: r, r }; } why(g, f); g.mask = null; return; }
  if (f < T.wall - 1) return how(g, f);
  if (f < T.turn - 7) return wall(g, f);
  if (f < T.ask - 6) { if (f < T.turn + 7) wall(g, f); push(g, f, T.turn - 7, 14, () => 0, () => turn(g, f)); return; }
  if (f < T.nf) { if (f < T.ask + 10) { turn(g, f); const s = stopAt(g), r = 3400 * whip(seg(f, T.ask - 6, T.ask + 10), 2.2); g.mask = { x: s.x, y: s.y, w: r, h: r, r }; } ask(g, f); g.mask = null; return; }
  if (f < T.trust - 7) { if (f < T.nf + 16) { ask(g, f); const u = whip(seg(f, T.nf, T.nf + 13), 2.1), z = ASK.z * 1.02, X = (CHIPBOX.x - ASK.x) * z, Y = (CHIPBOX.y - 6 - ASK.y) * z; g.mask = { x: X * (1 - u), y: Y * (1 - u), w: CHIPBOX.w * z + (1100 - CHIPBOX.w * z) * u, h: 116 * z + (1960 - 116 * z) * u, r: 30 * (1 - u) + 2 }; } gone(g, f); g.mask = null; return; }
  if (f < T.mark - 6) { if (f < T.trust + 7) gone(g, f); push(g, f, T.trust - 7, 14, () => 0, () => trust(g, f)); return; }
  mark(g, f, () => trust(g, f));
};
const FAST: [number, number][] = [[0, 12], [T.c3 - 3, T.c3 + 9], [T.c2 - 3, T.c2 + 9], [T.c1 - 3, T.c1 + 9], [T.rev - 4, T.rev + 10], [T.lie - 4, T.lie + 22], [T.conf - 16, T.conf + 14], [T.same - 3, T.same + 14], [T.why - 10, T.why + 10], [T.how - 18, T.how + 12], [T.fill + 16, T.lock + 2], [T.wall, T.wall + 36], [T.dive - 8, T.dive + 22], [T.turn - 8, T.turn + 8], [T.flip - 3, T.flip + 14], [T.ask - 7, T.ask + 11], [T.nf - 1, T.nf + 18], [T.trust - 8, T.trust + 8], [T.mark - 7, T.mark + 28]];
export const samples = (f: number) => (FAST.some(([a, b]) => f >= a && f <= b) ? 32 : 16);
const hal = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
let g: G | null = null;
export const frame = (out: CanvasRenderingContext2D, f: number, n = samples(f), scale = 1) => {
  if (!g) g = new G(document.createElement('canvas'), scale);
  g.begin(); for (let i = 0; i < n; i++) { const a = hal(i + 1, 5) * 6.2832, r = Math.sqrt(hal(i + 1, 7)) * 0.016; g.open(hal(i + 1, 2) - 0.5, hal(i + 1, 3) - 0.5, Math.cos(a) * r, Math.sin(a) * r); at(g, Math.min(T.end - 1, f + 0.56 * ((i + 0.5) / n - 0.5))); g.close(1 / n); }
  const hits = [[2, 1], [T.rev + 1, 0.7], [T.lie + 18, 1.3], [T.same + 6, 0.8], [T.why + 2, 0.9], [T.lock, 0.8], [T.flip + 9, 1], [T.nf + 12, 1.4]].reduce((s, [a, k]) => s + Math.abs(kick(f, a, k, 9)), 0), zoom = Math.max(...[T.conf - 4, T.how - 4, T.wall + 14, T.dive + 8, T.mark + 8].map((a) => cl(1 - Math.abs(f - a) / 10)));
  g.end({ ca: 0.012 * hits + 0.03 * zoom, warp: 0.05 * hits + 0.12 * zoom, grain: f > T.mark + 26 ? 0.008 : 0.028 }, f); out.drawImage(g.k, 0, 0, W, H); void outE;
};
