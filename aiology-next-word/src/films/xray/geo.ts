// Closed solids. Nothing here may have an open edge: the X-ray counts what goes in and what comes out.
import * as THREE from 'three';
import { v3, V } from './ray';
type BG = THREE.BufferGeometry; const PI = Math.PI;
const from = (p: number[], i: number[]): BG => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); return g; };
export const box = (w: number, h: number, d: number): BG => new THREE.BoxGeometry(w, h, d);
export const cyl = (r: number, h: number, n = 28, r2 = r): BG => new THREE.CylinderGeometry(r2, r, h, n);
/** a cylinder along z */
export const disc = (r: number, d: number, n = 36, r2 = r): BG => cyl(r, d, n, r2).rotateX(PI / 2);
export const ball = (r: number, sx = 1, sy = 1, sz = 1, n = 20): BG => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz);
export const torus = (R: number, r: number, n = 48, k = 8): BG => new THREE.TorusGeometry(R, r, k, n);
export const rr = (w: number, h: number, r: number, S: THREE.Shape | THREE.Path = new THREE.Shape()) => { const x = w / 2, y = h / 2, q = Math.min(r, x, y); S.moveTo(-x + q, -y); S.lineTo(x - q, -y); S.absarc(x - q, -y + q, q, -PI / 2, 0, false); S.lineTo(x, y - q); S.absarc(x - q, y - q, q, 0, PI / 2, false); S.lineTo(-x + q, y); S.absarc(-x + q, y - q, q, PI / 2, PI, false); S.lineTo(-x, -y + q); S.absarc(-x + q, -y + q, q, PI, PI * 1.5, false); return S; };
/** a flat shape given thickness, centred on z = 0 */
export const ext = (s: THREE.Shape | THREE.Shape[], d: number, seg = 8): BG => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, 0, -d / 2);
export const slab = (w: number, h: number, d: number, r: number, seg = 8) => ext(rr(w, h, r) as THREE.Shape, d, seg);
/** a rounded frame: outer size, wall */
export const frame = (w: number, h: number, d: number, r: number, t: number) => { const s = rr(w, h, r) as THREE.Shape; s.holes.push(rr(w - 2 * t, h - 2 * t, Math.max(0.01, r - t), new THREE.Path())); return ext(s, d); };
/** a slab with every edge rounded */
export const pillow = (w: number, h: number, d: number, r: number, b = d * 0.45, n = 4): BG => new THREE.ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, Math.max(0.01, r - b)) as THREE.Shape, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: n, curveSegments: 8 }).translate(0, 0, -(d - 2 * b) / 2);
/** turned on a lathe round y: a profile [radius, y] that starts and ends on the axis, or a closed ring */
export const lathe = (p: [number, number][], n = 40, closed = false): BG => { const P = closed ? [...p, p[0]] : p, v: number[] = [], i: number[] = []; for (const [r, y] of P) for (let k = 0; k <= n; k++) { const a = ((k % n) / n) * PI * 2; v.push(r * Math.sin(a), y, r * Math.cos(a)); } for (let j = 0; j + 1 < P.length; j++) for (let k = 0; k < n; k++) { const a = j * (n + 1) + k, b = a + 1, c = a + n + 1, d = c + 1; i.push(a, b, d, a, d, c); } return from(v, i); };
/** a wire along a path, capped */
export const wire = (pts: V[], r: number | ((t: number) => number), k = 7, closed = false): BG => {
  const n = pts.length, v: number[] = [], i: number[] = [], R = (t: number) => (typeof r === 'function' ? r(t) : r); let N = v3(); const tan = (j: number) => { const a = pts[closed ? (j - 1 + n) % n : Math.max(0, j - 1)], b = pts[closed ? (j + 1) % n : Math.min(n - 1, j + 1)]; return b.clone().sub(a).normalize(); };
  const T0 = tan(0); N = (Math.abs(T0.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0)).cross(T0).normalize(); const Ns: V[] = []; for (let j = 0; j < n; j++) { const t = tan(j); N = N.clone().addScaledVector(t, -N.dot(t)).normalize(); Ns.push(N); }
  if (closed) { const t = tan(0), e = Ns[n - 1].clone().addScaledVector(t, -Ns[n - 1].dot(t)).normalize(), a = Math.atan2(e.clone().cross(Ns[0]).dot(t), e.dot(Ns[0])); Ns.forEach((q, j) => q.applyAxisAngle(tan(j), (a * j) / n)); }
  for (let j = 0; j < n; j++) { const t = tan(j), B = t.clone().cross(Ns[j]), q = R(j / (n - 1)); for (let a = 0; a < k; a++) { const w = (a / k) * PI * 2, c = Math.cos(w) * q, s = Math.sin(w) * q; v.push(pts[j].x + Ns[j].x * c + B.x * s, pts[j].y + Ns[j].y * c + B.y * s, pts[j].z + Ns[j].z * c + B.z * s); } }
  for (let j = 0; j < (closed ? n : n - 1); j++) for (let a = 0; a < k; a++) { const b = (a + 1) % k, u = j * k, w = ((j + 1) % n) * k; i.push(u + a, u + b, w + b, u + a, w + b, w + a); }
  if (!closed) { for (let a = 1; a + 1 < k; a++) { i.push(0, a + 1, a); const e = (n - 1) * k; i.push(e, e + a, e + a + 1); } } return from(v, i);
};
export const curve = (p: number[][], n = 60, closed = false): V[] => { const c = new THREE.CatmullRomCurve3(p.map((q) => v3(...(q as [number, number, number]))), closed, 'centripetal'); const o = c.getPoints(n); if (closed) o.pop(); return o; };
/** spring or coil round y */
export const helix = (R: number, h: number, turns: number, per = 18, R2 = R): V[] => Array.from({ length: Math.round(turns * per) + 1 }, (_, k) => { const t = k / (turns * per), a = t * turns * PI * 2, r = R + (R2 - R) * t; return v3(r * Math.cos(a), h * (t - 0.5), r * Math.sin(a)); });
/** flat spiral in the xy plane */
export const spiral = (r0: number, r1: number, turns: number, per = 40): V[] => Array.from({ length: Math.round(turns * per) + 1 }, (_, k) => { const t = k / (turns * per), a = t * turns * PI * 2, r = r0 + (r1 - r0) * t; return v3(r * Math.cos(a), r * Math.sin(a), 0); });
export const gear = (r: number, teeth: number, d: number, tooth = 0.12, hole = 0.2, spokes = 0): BG => { const s = new THREE.Shape(); for (let k = 0; k < teeth; k++) { const a = (k / teeth) * PI * 2, w = PI / teeth; [[0, 1 - tooth], [0.25 * 2, 1], [0.5 * 2, 1], [0.75 * 2, 1 - tooth]].forEach(([q, e], j) => { const b = a + q * w; if (!k && !j) s.moveTo(r * e * Math.cos(b), r * e * Math.sin(b)); else s.lineTo(r * e * Math.cos(b), r * e * Math.sin(b)); }); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, r * hole, 0, PI * 2, true); s.holes.push(h); for (let k = 0; k < spokes; k++) { const a0 = ((k + 0.14) / spokes) * PI * 2, a1 = ((k + 0.86) / spokes) * PI * 2, q = new THREE.Path(); q.absarc(0, 0, r * (0.8 - tooth), a0, a1, false); q.absarc(0, 0, r * (hole + 0.14), a1, a0, true); q.closePath(); s.holes.push(q); } return ext(s, d, 6); };

/** A distance field turned into a closed skin (naive surface nets). */
export const skin = (f: (x: number, y: number, z: number) => number, lo: V, hi: V, h: number): BG => {
  const nx = Math.ceil((hi.x - lo.x) / h) + 2, ny = Math.ceil((hi.y - lo.y) / h) + 2, nz = Math.ceil((hi.z - lo.z) / h) + 2, F = new Float32Array(nx * ny * nz), id = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) F[id(x, y, z)] = x === 0 || y === 0 || z === 0 || x === nx - 1 || y === ny - 1 || z === nz - 1 ? 1 : f(lo.x + x * h, lo.y + y * h, lo.z + z * h);
  const V0 = new Int32Array(nx * ny * nz).fill(-1), p: number[] = [], t: number[] = [], C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const v = C.map((c) => F[id(x + c[0], y + c[1], z + c[2])]); let s = 0; v.forEach((q) => { if (q < 0) s++; }); if (!s || s === 8) continue; let a = 0, b = 0, c = 0, n = 0; for (const [i, j] of E) if (v[i] < 0 !== v[j] < 0) { const k = v[i] / (v[i] - v[j]); a += C[i][0] + (C[j][0] - C[i][0]) * k; b += C[i][1] + (C[j][1] - C[i][1]) * k; c += C[i][2] + (C[j][2] - C[i][2]) * k; n++; } V0[id(x, y, z)] = p.length / 3; p.push(lo.x + (x + a / n) * h, lo.y + (y + b / n) * h, lo.z + (z + c / n) * h); }
  const quad = (a: number, b: number, c: number, d: number, s: boolean) => { if (s) t.push(a, b, c, a, c, d); else t.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const q = F[id(x, y, z)] < 0; if (q !== F[id(x + 1, y, z)] < 0) quad(V0[id(x, y - 1, z - 1)], V0[id(x, y, z - 1)], V0[id(x, y, z)], V0[id(x, y - 1, z)], q); if (q !== F[id(x, y + 1, z)] < 0) quad(V0[id(x - 1, y, z - 1)], V0[id(x - 1, y, z)], V0[id(x, y, z)], V0[id(x, y, z - 1)], q); if (q !== F[id(x, y, z + 1)] < 0) quad(V0[id(x - 1, y - 1, z)], V0[id(x, y - 1, z)], V0[id(x, y, z)], V0[id(x - 1, y, z)], q); }
  return from(p, t);
};
/** the crossings must cancel: 0 for a closed mesh (sum of signed area vectors) */
export const leak = (g: BG) => { const P = g.getAttribute('position'), I = g.index!, a = v3(), b = v3(), c = v3(), s = v3(); let A = 0, vol = 0; for (let k = 0; k < (I ? I.count : P.count); k += 3) { const i = (e: number) => (I ? I.getX(k + e) : k + e); a.fromBufferAttribute(P, i(0)); b.fromBufferAttribute(P, i(1)); c.fromBufferAttribute(P, i(2)); vol += a.dot(b.clone().cross(c)) / 6; const n = b.clone().sub(a).cross(c.clone().sub(a)); A += n.length(); s.add(n); } return [s.length() / A, vol]; };
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** distance to a capsule whose radius goes from ra to rb */
export const cap = (a: V, b: V, ra: number, rb = ra) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz || 1; return (x: number, y: number, z: number) => { const px = x - a.x, py = y - a.y, pz = z - a.z, t = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / L)); return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); }; };
