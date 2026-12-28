// A hand, from the outside in: skin, bones, marrow, a ring and a watch.
import { ball, box, cap, cyl, disc, gear, lathe, leak, skin, smin, torus, wire, spiral, frame } from './geo';
import { at, Kit, v3, V } from './ray';
import { m } from './stuff';
import * as THREE from 'three';

type Bone = { a: V; b: V; r: number; h: number; h2: number; j: number };
const lerp = (a: V, b: V, t: number) => a.clone().lerp(b, t);
/** shaft, two heads, hollow inside */
const bone = (k: Kit, o: Bone, sk?: (v: V) => [number, number, number]) => { const { a, b, r, h, h2 } = o, w1 = cap(a, b, r * 1.12, r), hd = cap(a, lerp(a, b, 0.05), h), h3 = cap(lerp(a, b, 0.95), b, h2), f = (x: number, y: number, z: number) => smin(smin(w1(x, y, z), hd(x, y, z), 0.55), h3(x, y, z), 0.5), R = Math.max(h, h2) + 0.35, lo = v3(Math.min(a.x, b.x) - R, Math.min(a.y, b.y) - R, Math.min(a.z, b.z) - R), hi = v3(Math.max(a.x, b.x) + R, Math.max(a.y, b.y) + R, Math.max(a.z, b.z) + R); k.add(skin(f, lo, hi, Math.max(0.1, r * 0.3)), m.bone, null, { j: o.j, skin: sk }); const g = cap(lerp(a, b, 0.1), lerp(a, b, 0.9), r * 0.62, r * 0.52); k.add(skin(g, lo, hi, Math.max(0.1, r * 0.3)), m.marrow, null, { j: o.j, skin: sk }); };
/** Joint positions of one finger: base, direction, side it folds towards, lengths, and how far each joint is folded (degrees). */
const finger = (p: V, d: V, up: V, L: number[], fold: number[]) => { const o = [p.clone()], ax = d.clone().cross(up).normalize(); let q = d.clone().normalize(), c = p.clone(); L.forEach((l, i) => { q = q.clone().applyAxisAngle(ax, (fold[i] * Math.PI) / 180); c = c.clone().addScaledVector(q, l); o.push(c); }); return o; };

/**
 * A left hand holding a phone up. The phone stands on the origin plane (its middle at 0,0,0, screen towards +z);
 * the palm is behind it, four fingers come round its right edge, the thumb (joints 1 and 2) works the screen.
 */
export const holding = () => {
  const k = new Kit(), dir = v3(0.80, 0.60, 0.0).normalize(), up = v3(0.0, 0.05, 1).normalize(), side = up.clone().cross(dir).normalize(); // side: towards the thumb
  const O = v3(-4.6, -8.6, -2.6), P = (s: number, l: number, u = 0) => O.clone().addScaledVector(side, s).addScaledVector(dir, l).addScaledVector(up, u);
  const F = [
    { base: P(2.7, 8.4, 0.0), d: 7, L: [4.2, 2.6, 2.0], fold: [16, 62, 34], r: 0.42 },
    { base: P(0.8, 8.8, 0.1), d: 1, L: [4.6, 3.0, 2.1], fold: [14, 62, 36], r: 0.44 },
    { base: P(-1.1, 8.3, 0.0), d: -5, L: [4.3, 2.8, 2.1], fold: [16, 62, 36], r: 0.41 },
    { base: P(-2.8, 7.4, -0.1), d: -12, L: [3.4, 2.1, 1.9], fold: [20, 60, 36], r: 0.35 },
  ].map((q) => ({ ...q, p: finger(q.base, dir.clone().applyAxisAngle(up, (q.d * Math.PI) / 180), up, q.L, q.fold) }));
  const cmc = P(2.5, 2.0, 0.6), T = [cmc, v3(-5.3, -2.7, -0.2), v3(-4.1, 0.2, 1.7), v3(-1.7, 1.3, 1.75)]; // the thumb, by hand
  const thumb = (v: V): [number, number, number] => { const s = (p: V, q: V) => { const d = q.clone().sub(p), L = d.length(); return v.clone().sub(p).dot(d) / L; }; const near = cap(T[0], T[1], 0)(v.x, v.y, v.z), n1 = cap(T[1], T[2], 0)(v.x, v.y, v.z), n2 = cap(T[2], T[3], 0)(v.x, v.y, v.z); const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); }; const others = Math.min(...F.map((q) => cap(q.p[0], q.p[1], 0)(v.x, v.y, v.z)), cap(P(2.0, 2.2), F[0].p[0], 0)(v.x, v.y, v.z)); if (Math.min(n1, n2) > near + 0.3 && s(T[1], T[2]) < -0.6) return [0, 1, 0]; const w1 = sm((s(T[1], T[2]) + 0.9) / 1.8) * sm((others - Math.min(n1, n2) + 1.4) / 1.6), w2 = sm((s(T[2], T[3]) + 0.7) / 1.4); return w2 > 0 && w1 > 0.98 ? [1, 2, w2] : [0, 1, w1]; };
  // bones
  const wrist = [P(1.7, 0.4), P(0.6, 0.3), P(-0.6, 0.4), P(-1.6, 0.9)], row = [P(1.7, 1.9, 0.1), P(0.6, 1.9), P(-0.5, 1.8), P(-1.5, 2.1, -0.1)];
  F.forEach((q, i) => { bone(k, { a: row[i].clone().lerp(q.base, 0.14), b: q.base, r: q.r * 0.92, h: 0.66, h2: 0.72, j: 0 }); q.L.forEach((_, n) => { const a = q.p[n], b = q.p[n + 1], g = b.clone().sub(a).normalize(); bone(k, { a: a.clone().addScaledVector(g, n ? 0.42 : 0.62), b: b.clone().addScaledVector(g, n === 2 ? -0.62 : -0.34), r: q.r * [0.92, 0.8, 0.62][n], h: q.r * [1.55, 1.36, 1.2][n], h2: q.r * [1.22, 1.08, 0.86][n], j: 0 }); }); });
  bone(k, { a: lerp(T[0], T[1], 0.06), b: lerp(T[0], T[1], 0.93), r: 0.5, h: 0.8, h2: 0.72, j: 0 }); bone(k, { a: lerp(T[1], T[2], 0.13), b: lerp(T[1], T[2], 0.9), r: 0.42, h: 0.68, h2: 0.56, j: 1 }); bone(k, { a: lerp(T[2], T[3], 0.17), b: lerp(T[2], T[3], 0.8), r: 0.33, h: 0.56, h2: 0.4, j: 2 });
  [...wrist, ...row].forEach((p, i) => k.add(ball(0.86 + 0.08 * Math.sin(i * 2.3), 1, 0.95, 0.8, 14), m.bone, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)));
  const arm = v3(0.42, 0.9, 0.02).normalize(), el = (s: number) => P(s, -0.5).addScaledVector(arm, -24); bone(k, { a: el(1.6), b: P(1.15, -0.75, 0.05), r: 0.74, h: 1.0, h2: 1.22, j: 0 }); bone(k, { a: el(-1.6), b: P(-1.55, -0.55, -0.1), r: 0.56, h: 1.1, h2: 0.74, j: 0 });
  // skin
  const S: ((x: number, y: number, z: number) => number)[] = []; F.forEach((q, i) => { S.push(cap(row[i], q.p[0], 1.15, 1.02)); q.L.forEach((_, n) => S.push(cap(q.p[n], q.p[n + 1], [0.98, 0.9, 0.8][n] * (i === 3 ? 0.86 : 1), [0.9, 0.8, 0.62][n] * (i === 3 ? 0.86 : 1)))); });
  const pad = cap(P(1.9, 2.4, 0.7), P(1.6, 5.4, 0.6), 1.35, 1.1), pad2 = cap(P(-1.7, 1.8, 0.5), P(-1.9, 5.4, 0.4), 1.25, 1.0), TH = [cap(T[0], T[1], 1.3, 1.12), cap(T[1], T[2], 1.06, 0.98), cap(T[2], T[3], 0.98, 0.72)], fore = cap(P(0, -1.2), P(0, -1).addScaledVector(arm, -26), 2.15, 3.3), wr = cap(P(1.1, 0.3), P(-1.0, 0.4), 1.5, 1.45);
  const f = (x: number, y: number, z: number) => { let d = 9; for (let i = 0; i < 4; i++) { let q = 9; for (let n = 0; n < 4; n++) q = smin(q, S[i * 4 + n](x, y, z), 0.35); d = smin(d, q, i ? 0.42 : 0.1); } d = smin(d, smin(pad(x, y, z), pad2(x, y, z), 0.9), 1.0); d = smin(d, smin(wr(x, y, z), fore(x, y, z), 1.6), 1.6); return smin(d, smin(smin(TH[0](x, y, z), TH[1](x, y, z), 0.4), TH[2](x, y, z), 0.35), 0.8); };
  const all = [...F.flatMap((q) => q.p), ...T, ...wrist, el(3), el(-3)], lo = v3(1e9, 1e9, 1e9), hi = v3(-1e9, -1e9, -1e9); all.forEach((p) => { lo.min(p); hi.max(p); }); k.add(skin(f, lo.subScalar(3.6), hi.addScalar(2), 0.3), m.skin, null, { skin: thumb });
  // a ring, a watch
  const rg = lerp(F[2].p[0], F[2].p[1], 0.5), rd = F[2].p[1].clone().sub(F[2].p[0]).normalize(), qr = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), rd); k.add(lathe([[0.98, -0.2], [1.1, -0.2], [1.12, 0], [1.1, 0.2], [0.98, 0.2]], 40, true), m.thinsteel, new THREE.Matrix4().compose(rg, qr, v3(1, 1, 1)));
  return { k, T };
};
/** A watch: case, crystal, wheels on their own joints (3 onwards), mainspring, strap ring. Faces +z, 4 across. */
export const watch = (k: Kit, M: THREE.Matrix4) => { const A = (x: number, y: number, z: number, rz = 0) => M.clone().multiply(at(x, y, z, 0, 0, rz)); k.add(lathe([[1.75, -0.45], [2.02, -0.42], [2.1, 0], [2.0, 0.42], [1.8, 0.5]], 60, true).rotateX(Math.PI / 2), m.thinsteel, M).add(disc(1.8, 0.08, 48), m.thinsteel, A(0, 0, -0.42)).add(disc(1.8, 0.12, 48), m.glass, A(0, 0, 0.44)); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; k.add(box(i % 3 ? 0.07 : 0.13, 0.26, 0.05), m.steel, M.clone().multiply(at(1.52 * Math.sin(a), 1.52 * Math.cos(a), 0.3, 0, 0, (-a * 180) / Math.PI))); } k.add(cyl(0.2, 0.34, 16).rotateZ(Math.PI / 2), m.steel, A(2.24, 0, 0)); return k; };
export const GEARS: [number, number, number, number, number][] = [[-0.55, -0.5, 0.78, 36, 1], [0.62, -0.35, 0.52, 24, -1.5], [0.35, 0.62, 0.62, 28, 1.26], [-0.62, 0.62, 0.42, 20, -1.86]];
void frame; void wire; void spiral; void gear; void torus; void leak;
