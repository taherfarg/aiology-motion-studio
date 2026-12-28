// Drawing engine for the journey film: easing, grain-shaded vector shapes, Arabic words, the nested zoom.
export type Ctx = CanvasRenderingContext2D;
export const W = 1080, H = 1920, TAU = Math.PI * 2;
import { bare, fitK, was } from '../fit';
export const K = {
  coral: '#FF6B4A', coralD: '#DB4327', coralDD: '#A92E18', coralL: '#FF9479', coralXL: '#FFC7B6',
  yellow: '#F5BB42', yellowD: '#DE9620', yellowL: '#FFD988', cream: '#FFF1D6',
  mint: '#47B78A', mintD: '#2B8C67', mintDD: '#185C45', mintL: '#8FE0BE',
  lav: '#A78BCE', lavD: '#7A5BB3', violet: '#5B3FA0', violetD: '#382566', lavL: '#D9CAF0',
  orange: '#F4A261', orangeD: '#D97B3A', teal: '#17A2A2', tealD: '#0D7478', tealDD: '#084C53', aqua: '#C9F2E8',
  ink: '#252525', white: '#FFFFFF', skin: '#C67C55', skinD: '#93492F', skinL: '#F0B797',
};

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (f: number, a: number, b: number) => cl((f - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const outQ = (t: number, p = 4) => 1 - (1 - t) ** p;
export const inQ = (t: number, p = 3) => t ** p;
/** Steep in-out: a whip that leaves slowly, peaks hard and brakes. */
export const whip = (t: number, p = 2.6) => { const u = cl(t); const a = u ** p; return a / (a + (1 - u) ** p); };
/** Damped spring from 0 to 1 (30 fps clock), overshoots once. */
export const spring = (f: number, at: number, hz = 2.6, damp = 9) => {
  const t = (f - at) / 30; if (t <= 0) return 0;
  const w = TAU * hz; return 1 - Math.exp(-damp * t) * (Math.cos(w * t) + (damp / w) * Math.sin(w * t));
};
export const rnd = (i: number, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixC = (a: string, b: string, t: number) => {
  const p = hex(a), q = hex(b), u = cl(t);
  return '#' + p.map((v, i) => Math.round(mix(v, q[i], u)).toString(16).padStart(2, '0')).join('');
};
export const al = (h: string, a: number) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };

// ---- scale of the world being drawn, for level of detail
let PX = 1;
export const px = () => PX;

// ---- shapes
export const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
export const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => { if (w <= 0 || h <= 0) return; c.beginPath(); rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); };
export const disc = (c: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient) => { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
export const ring = (c: Ctx, x: number, y: number, r: number, w: number, color: string) => { if (r <= 0 || w <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = color; c.lineWidth = w; c.stroke(); };
export const poly = (c: Ctx, p: number[], fill: string) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = fill; c.fill(); };
export const line = (c: Ctx, p: number[], w: number, color: string) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
export const field = (c: Ctx, fill: string | CanvasGradient) => { c.fillStyle = fill; c.fillRect(-4000, -4000, 9000, 10000); };
export const lin = (c: Ctx, x0: number, y0: number, x1: number, y1: number, ...s: [number, string][]) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
export const rad = (c: Ctx, x: number, y: number, r0: number, r1: number, ...s: [number, string][]) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };

// ---- stippled shading: a gradient made of grain, the texture of the whole film
const sprites = new Map<string, HTMLCanvasElement>();
const stipple = (color: string, n: number) => {
  const key = color + n; const hit = sprites.get(key); if (hit) return hit;
  const s = document.createElement('canvas'); s.width = s.height = n;
  const c = s.getContext('2d')!; const im = c.createImageData(n, n); const [r, g, b] = hex(color);
  let q = 1234567 + n;
  const R = () => { q = (q * 1103515245 + 12345) & 0x7fffffff; return q / 0x7fffffff; };
  for (let y = 0, i = 0; y < n; y++) { const p = ((y + 0.5) / n) ** 1.45; for (let x = 0; x < n; x++, i += 4) { im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = 255 * (0.35 * p + 0.65 * (R() < p ? 1 : 0)); } }
  c.putImageData(im, 0, 0); sprites.set(key, s); return s;
};
/** Shade the clipped area: clear at (x0,y0), full colour at (x1,y1) and beyond. */
export const shade = (c: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, a = 0.55) => {
  const L = Math.hypot(x1 - x0, y1 - y0), E = 2600;
  c.save(); c.globalAlpha *= a; c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
  if (PX < 0.42 || PX > 2.4) { c.fillStyle = lin(c, 0, 0, 0, L, [0, al(color, 0)], [0.5, al(color, 0.36)], [1, color]); c.fillRect(-E, 0, 2 * E, L); }
  else {
    const n = [64, 128, 256, 512, 1024].reduce((b, s) => (Math.abs(Math.log(s / L)) < Math.abs(Math.log(b / L)) ? s : b), 64);
    const k = L / n; c.save(); c.scale(k, k); c.fillStyle = c.createPattern(stipple(color, n), 'repeat')!; c.fillRect(-E / k, 0, (2 * E) / k, n); c.restore();
  }
  c.fillStyle = color; c.fillRect(-E, L - 0.5, 2 * E, 5000); c.restore();
};
type Sh = [color: string, x0: number, y0: number, x1: number, y1: number, a?: number];
/** Fill a path and shade it with grain. */
export const vol = (c: Ctx, path: () => void, fill: string | CanvasGradient, ...sh: Sh[]) => {
  c.beginPath(); path(); c.fillStyle = fill; c.fill();
  if (sh.length) { c.save(); c.clip(); sh.forEach((s) => shade(c, ...s)); c.restore(); }
};
export const glow = (c: Ctx, x: number, y: number, r: number, color: string, a = 0.6) => { c.fillStyle = rad(c, x, y, 0, r, [0, al(color, a)], [0.45, al(color, a * 0.32)], [1, al(color, 0)]); c.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const cloud = (c: Ctx, x: number, y: number, s: number, fill: string, sh?: string) => {
  const p = () => { c.moveTo(x - 120 * s, y); c.arc(x - 78 * s, y - 30 * s, 42 * s, Math.PI * 0.75, Math.PI * 1.55); c.arc(x - 10 * s, y - 62 * s, 62 * s, Math.PI * 1.15, Math.PI * 1.95); c.arc(x + 76 * s, y - 32 * s, 44 * s, Math.PI * 1.5, Math.PI * 0.35); c.lineTo(x + 100 * s, y); c.closePath(); };
  vol(c, p, fill, ...(sh ? [[sh, x, y - 90 * s, x + 12 * s, y + 6 * s, 0.5] as Sh] : []));
};

// ---- type
export const font = (size: number, weight = 700) => `${weight} ${size}px Cairo`;
export const text = (c: Ctx, t: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center') => {
  c.font = font(size); c.textAlign = align; c.textBaseline = 'alphabetic'; c.direction = /[\u0600-\u06ff]/.test(t) ? 'rtl' : 'ltr'; c.fillStyle = color; const k = fitK(t, (q) => c.measureText(q).width); if (k < 1) c.font = font(size * k); c.fillText(t, x, y);
};

export type Title = { lines: string[]; from: number; to: number; y: number; size: number; color: (f: number) => string; key?: string; box?: (f: number) => string; on?: (f: number) => string; push?: number; gap?: number };
/** Whole Arabic words rise behind a mask and settle; the key word sits on a solid block that opens first. */
export const title = (c: Ctx, f: number, t: Title) => {
  if (f < t.from || f > t.to) return;
  const q = seg(f, t.to - 8, t.to), z = Math.exp((t.push ?? 1) * 1.5 * q ** 2.4);
  c.save(); c.globalAlpha = 1 - q ** 3; c.translate(W / 2, H * 0.52); c.scale(z, z); c.translate(-W / 2, -H * 0.52);
  let n = 0;
  t.lines.forEach((l, li) => {
    c.font = font(t.size); const fk = fitK(l, (q) => c.measureText(q).width); if (fk < 1) c.font = font(t.size * fk); const words = l.split(' '), key = t.lines.some((q) => was(q) !== undefined) && !t.lines.some((q) => q.split(' ').some((w) => bare(w) === t.key)) ? (li === t.lines.length - 1 ? bare(words[words.length - 1]) : '') : t.key, sp = t.size * 0.27, pad = t.size * 0.2;
    const isKey = (w: string) => !!t.key && !!key && bare(w) === key;
    const ws = words.map((w) => c.measureText(w).width + (isKey(w) ? pad * 2 : 0));
    let x = W / 2 + (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    const y = t.y + li * t.size * 1.42;
    words.forEach((w, i) => {
      const at = t.from + n++ * (t.gap ?? 2.6), k = isKey(w), p = spring(f, at + (k ? 3 : 0), 1.9, 11), cx = x - ws[i] / 2;
      if (k) {
        const o = spring(f, at - 1, 2.1, 10);
        c.save(); c.translate(cx, y - t.size * 0.34); c.rotate(-0.028 * o); c.scale(Math.max(0, o), Math.max(0, 0.55 + 0.45 * o));
        box(c, -ws[i] / 2, -t.size * 0.68, ws[i], t.size * 1.36, t.size * 0.24, t.box?.(f) ?? K.ink); c.restore();
      }
      c.save(); c.beginPath(); c.rect(cx - ws[i] / 2 - 30, y - t.size * 1.12, ws[i] + 60, t.size * 1.62); c.clip();
      c.translate(cx, y); if (k) { c.translate(0, -t.size * 0.34); c.rotate(-0.028); c.translate(0, t.size * 0.34); }
      c.translate(0, (1 - p) * t.size * 1.5); c.rotate((1 - p) * 0.12);
      text(c, w, 0, 0, t.size * Math.min(1, fk), k ? t.on?.(f) ?? K.white : t.color(f)); c.restore();
      x -= ws[i] + sp;
    });
  });
  c.restore();
};

/** The traveller: the question itself, a coral ball carrying its question mark. */
export const ball = (c: Ctx, x: number, y: number, r: number, o: { ang?: number; stretch?: number; spin?: number; a?: number } = {}) => {
  if (r <= 0) return;
  const s = o.stretch ?? 0;
  c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(o.ang ?? 0); c.scale(1 + s, 1 - s * 0.42); c.rotate(-(o.ang ?? 0));
  disc(c, 0, 0, r * 1.2, K.white);
  vol(c, () => c.arc(0, 0, r, 0, TAU), K.coral, [K.coralD, -r * 0.5, -r * 0.6, r * 0.7, r * 0.9, 0.9]);
  c.rotate(o.spin ?? 0); text(c, '؟', 0, r * 0.44, r * 1.5, K.white); c.restore();
};
/** A tapered tail of light behind something fast. */
export const tail = (c: Ctx, x: number, y: number, ang: number, len: number, w: number, color: string, a = 0.85) => {
  if (len < 2) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(-len * 0.45, -w * 0.7, -len, 0); c.quadraticCurveTo(-len * 0.45, w * 0.7, 0, w); c.closePath();
  c.fillStyle = lin(c, 0, 0, -len, 0, [0, al(color, a)], [1, al(color, 0)]); c.fill(); c.restore();
};
/** Shape burst: rings and rays leaving a point. */
export const burst = (c: Ctx, f: number, at: number, x: number, y: number, R: number, cols: string[], rays = 14, len = 20) => {
  const t = (f - at) / len; if (t <= 0 || t >= 1.3) return;
  cols.forEach((k, i) => { const u = cl(t - i * 0.13); if (u > 0 && u < 1) ring(c, x, y, R * (0.25 + 0.75 * outQ(u, 3.4)), R * 0.17 * (1 - u) ** 1.7, k); });
  const u = cl(t * 1.15); if (u <= 0 || u >= 1) return;
  for (let i = 0; i < rays; i++) { const a = (i / rays) * TAU + 0.2, m = i % 2 ? 1 : 0.8, r1 = R * m * (0.35 + 0.95 * outQ(u, 3)), r0 = mix(R * 0.35, r1, u ** 0.7); line(c, [x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1], R * 0.035 * (1 - u), cols[i % cols.length]); }
};

// ---- the nested zoom
export type Env = { open: number; child: () => void; inner: number };
export type Place = { x: number; y: number; s: number };
export type World = { draw: (c: Ctx, f: number, e: Env) => void; place?: (f: number) => Place };
/** Depth d: at n the frame is world n; between n and n+1 the lens travels, in log space, into its child. */
export const dive = (c: Ctx, f: number, ws: World[], d: number) => {
  const n = cl(Math.floor(d), 0, ws.length - 1), u = d - n;
  const node = (i: number, k: number) => {
    PX = k;
    ws[i].draw(c, f, { open: cl(d - i), inner: d - i, child: () => {
      if (i + 1 >= ws.length) return; const a = ws[i].place!(f); if (k * a.s * W < 5) return;
      c.save(); c.translate(a.x, a.y); c.scale(a.s, a.s); node(i + 1, k * a.s); c.restore(); PX = k;
    } });
  };
  c.save();
  const a = ws[n].place?.(f); let k = 1;
  if (a && n + 1 < ws.length) { k = a.s ** -u; const x = a.x / (1 - a.s), y = a.y / (1 - a.s); c.translate(x, y); c.scale(k, k); c.translate(-x, -y); }
  node(n, k); c.restore(); PX = 1;
};
