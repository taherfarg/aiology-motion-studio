// The planet (Natural Earth coastlines, public domain), the sea with its cable, and the tunnel of light inside it.
import { geoDistance, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import { al, ball, box, cl, cloud, Ctx, disc, field, glow, K, lin, line, mix, mixC, outQ, poly, rad, ring, rnd, rr, seg, shade, smooth, TAU, vol, World } from './engine';
import { T } from './timeline';

const topo = land110 as unknown as Topology;
const land = feature(topo, topo.objects.land);
export const CAIRO: [number, number] = [31.2, 30], FAR: [number, number] = [-77.5, 39];
const G = { x: 540, y: 1060, r: 400 };
const route = geoInterpolate(CAIRO, FAR);
export type Site = 'cairo' | 'sea' | 'far';
/** Where the globe is turned: it follows the question out, and spins back with the answer. */
const facing = (f: number, site: Site): [number, number] => {
  if (site === 'far') return FAR;
  if (site === 'cairo') return f < 500 ? route(smooth(seg(f, T.launch + 4, T.sea + 6)) * 0.5) : route(0);
  return route(smooth(seg(f, T.launch + 4, T.sea + 6)) * 0.5);
};
/** How high the question flies over the ground while the globe turns. */
export const lift = (f: number) => Math.sin(Math.PI * smooth(seg(f, T.launch, T.sea - 4))) ** 0.8;
const stars = (c: Ctx, f: number) => {
  for (let i = 0; i < 90; i++) { const x = rnd(i, 1) * 1700 - 300, y = rnd(i, 2) * 2500 - 300, r = 2 + rnd(i, 3) * 5, a = 0.35 + 0.5 * Math.abs(Math.sin(f / 18 + i)); if (i % 11 === 0) { const s = r * 3.4; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fillStyle = al(K.cream, a); c.fill(); } else disc(c, x, y, r, al(i % 4 ? K.lavL : K.yellow, a)); }
};
/** One globe for every pass. `turn` overrides the facing during the rewind, `badge` is how open the active place is. */
export const earth = (site: Site, turn?: (f: number) => [number, number], town?: World): World => ({
  place: () => { const s = site === 'sea' ? 0.03 : 0.05; return { x: G.x - 540 * s, y: G.y - 960 * s, s }; },
  draw: (c, f, e) => {
    field(c, K.violet); c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, K.violetD, 560, 900, 420, 2200, 0.85); c.restore();
    for (let i = 3; i > 0; i--) disc(c, G.x, G.y, G.r + 60 + i * 96 + Math.sin(f / 14 + i) * 8, al(K.lav, 0.13)); stars(c, f);
    const rot = turn ? turn(f) : facing(f, site);
    const p = geoOrthographic().translate([G.x, G.y]).scale(G.r).clipAngle(90).precision(0.6).rotate([-rot[0], -rot[1], 0]), path = geoPath(p, c);
    // the far half of the orbit
    const orb = (front: boolean) => { c.save(); c.translate(G.x, G.y); c.rotate(-0.42); c.beginPath(); c.ellipse(0, 0, 560, 150, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); c.strokeStyle = al(K.lavL, 0.5); c.lineWidth = 5; c.setLineDash([3, 20]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]); const a = f / 30; if (Math.sin(a) > 0 === front) { c.translate(Math.cos(a) * 560, Math.sin(a) * 150); c.rotate(a); box(c, -58, -13, 42, 26, 4, K.teal); box(c, 16, -13, 42, 26, 4, K.teal); vol(c, () => rr(c, -19, -20, 38, 40, 9), K.white, [K.lav, -10, -10, 16, 20, 0.8]); disc(c, 0, 0, 7, K.coral); } c.restore(); };
    orb(false);
    ring(c, G.x, G.y, G.r + 16, 32, al(K.aqua, 0.28));
    vol(c, () => c.arc(G.x, G.y, G.r, 0, TAU), K.teal, ['#5FD3C6', G.x + 60, G.y - 60, G.x - 330, G.y - 330, 0.75]);
    c.save(); c.beginPath(); c.arc(G.x, G.y, G.r, 0, TAU); c.clip();
    c.save(); c.translate(10, 14); c.beginPath(); path(land); c.fillStyle = al(K.tealDD, 0.45); c.fill(); c.restore();
    c.beginPath(); path(land); c.fillStyle = '#FFDF9E'; c.fill(); c.save(); c.clip(); shade(c, K.orange, G.x - 90, G.y - 100, G.x + 330, G.y + 330, 0.95); shade(c, K.mint, G.x, G.y - 120, G.x - 60, G.y - 420, 0.7); c.restore();
    shade(c, K.violetD, G.x + 30, G.y + 60, G.x + 330, G.y + 330, 0.72);
    c.restore(); c.save(); c.beginPath(); c.arc(G.x - 6, G.y - 6, G.r - 16, Math.PI * 1.02, Math.PI * 1.5); c.strokeStyle = al(K.white, 0.6); c.lineWidth = 12; c.lineCap = 'round'; c.stroke(); c.restore();
    // weather
    for (let i = 0; i < 9; i++) { const q: [number, number] = [rnd(i, 5) * 360 - 180 + f * 0.22, rnd(i, 6) * 120 - 60], d = geoDistance(q, rot); if (d < 1.2) { const [x, y] = p(q)!, z = Math.cos(d); c.save(); c.translate(x + (x - G.x) * 0.05, y + (y - G.y) * 0.05); c.scale(0.35 + 0.65 * z, 1); cloud(c, 0, 0, 0.55, al(K.white, 0.95), K.lavL); c.restore(); } }
    orb(true);
    // the route: a coral arc lifted off the ground, drawn behind the question
    if (site !== 'far' && !turn && f > T.launch) {
      const t = smooth(seg(f, T.launch, T.sea + 6)) * 0.5, N = 40, pts: number[] = [], up = lift(f);
      for (let i = 0; i <= N; i++) { const u = i / N, q = route(u * t); if (geoDistance(q, rot) > 1.5) continue; const [x, y] = p(q)!; pts.push(x - 40 * up * u ** 3, y - 118 * up * Math.sin((u * Math.PI) / 2) ** 0.8); }
      if (pts.length > 3) { line(c, pts, 22, al(K.white, 0.95)); line(c, pts, 11, K.coral); }
    }
    // Cairo is a porthole onto the city
    const cairo = p(CAIRO)!, seen = geoDistance(CAIRO, rot) < 1.4;
    if (site === 'cairo') { const R = mix(56, 1500 * 0.05, e.open); for (let i = 2; i >= 0; i--) { const w = (f / 26 + i / 3) % 1; if (e.open < 0.05 && f > T.earth) ring(c, G.x, G.y, 60 + w * 110, 9 * (1 - w), al(K.white, 1 - w)); } disc(c, G.x, G.y, R + 9, K.white); c.save(); c.beginPath(); c.arc(G.x, G.y, R, 0, TAU); c.clip(); e.child(); c.restore(); }
    else if (seen && site === 'sea') { const s = 0.05, R = 56 * (1 - 0.3 * seg(f, T.launch, T.sea)); disc(c, cairo[0], cairo[1], R + 9, K.white); c.save(); c.beginPath(); c.arc(cairo[0], cairo[1], R, 0, TAU); c.clip(); c.translate(cairo[0] - 540 * s, cairo[1] - 960 * s); c.scale(s, s); town?.draw(c, f, { open: 0, inner: -1, child: () => {} }); c.restore(); }
    if (site === 'sea' && e.open > 0) { const R = 40 * outQ(cl(e.open * 2.2), 2); [K.aqua, K.coral, K.white].forEach((k, i) => disc(c, G.x, G.y, R * (1.5 - i * 0.17), k)); c.save(); c.beginPath(); c.arc(G.x, G.y, R, 0, TAU); c.clip(); e.child(); c.restore(); }
    if (site === 'far') { const R = mix(50, 75, e.open); disc(c, G.x, G.y, R + 9, K.white); c.save(); c.beginPath(); c.arc(G.x, G.y, R, 0, TAU); c.clip(); e.child(); c.restore(); }
    // clouds between the city and space, parting past the lens
    if (site !== 'sea' && e.open > 0.02 && e.open < 1) { const a = Math.sin(Math.PI * cl(e.open * 1.15 - 0.05)), z = 0.05 * 20 ** (0.9 - e.open * 1.35); for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU + 0.3, R = (330 + 210 * rnd(i, 8)) * z * 2.3; c.globalAlpha = a; cloud(c, G.x + Math.cos(t) * R, G.y + Math.sin(t) * R * 1.35, z * (2.6 + 2 * rnd(i, 9)), K.white, K.lavL); } c.globalAlpha = 1; }
  },
});

// ------------------------------------------------------------------ under the sea
const SPEED = 31;
const seaX = (f: number) => -(f - T.sea) * SPEED;
const cableY = (x: number) => 1500 + 54 * Math.sin(x / 390) + 22 * Math.sin(x / 163 + 1);
const ballS = (f: number) => { const x = 540 + 46 * Math.sin(f / 19); return { x, y: cableY(x + seaX(f)) }; };
const fish = (c: Ctx, f: number, x: number, y: number, s: number, k: string, d: string) => {
  const w = Math.sin(f * 0.5 + x * 0.01) * 0.3; c.save(); c.translate(x, y); c.scale(-s, s);
  c.save(); c.translate(-50, 0); c.rotate(w); poly(c, [8, 0, -46, -34, -34, 0, -46, 34], d); c.restore();
  vol(c, () => { c.moveTo(-54, 0); c.bezierCurveTo(-20, -52, 46, -42, 66, 0); c.bezierCurveTo(46, 42, -20, 52, -54, 0); c.closePath(); }, k, [d, 0, -20, 10, 44, 0.8]); disc(c, 38, -9, 9, K.white); disc(c, 40, -9, 5, K.ink); c.restore();
};
const whale = (c: Ctx, f: number, x: number, y: number, s: number) => {
  c.save(); c.translate(x, y); c.scale(s, s); const w = Math.sin(f / 9);
  c.save(); c.translate(360, 6); c.rotate(w * 0.16); vol(c, () => { c.moveTo(-90, -26); c.bezierCurveTo(0, -30, 60, -60, 96, -128); c.bezierCurveTo(118, -60, 96, -20, 70, 6); c.bezierCurveTo(104, 30, 120, 70, 100, 118); c.bezierCurveTo(50, 60, 0, 40, -90, 46); c.closePath(); }, K.lavD, [K.violetD, 0, -60, 60, 100, 0.7]); c.restore();
  const body = () => { c.moveTo(-380, 30); c.bezierCurveTo(-400, -120, -220, -190, -40, -172); c.bezierCurveTo(140, -154, 260, -60, 330, -26); c.lineTo(330, 48); c.bezierCurveTo(200, 120, 20, 176, -160, 160); c.bezierCurveTo(-300, 146, -376, 110, -380, 30); c.closePath(); };
  vol(c, body, K.lav, [K.violet, -120, -120, 60, 200, 0.85]); c.save(); c.beginPath(); body(); c.clip(); c.beginPath(); c.moveTo(-420, 50); c.bezierCurveTo(-240, 70, -60, 90, 120, 200); c.lineTo(-420, 260); c.closePath(); c.fillStyle = K.lavL; c.fill(); for (let i = 0; i < 6; i++) line(c, [-370 + i * 46, 74 + i * 8, -350 + i * 52, 190], 5, al(K.lavD, 0.6)); c.restore();
  disc(c, -262, 10, 17, K.white); disc(c, -266, 11, 10, K.ink); c.save(); c.translate(-90, 110); c.rotate(0.5 + w * 0.14); vol(c, () => c.ellipse(20, 60, 36, 104, -0.5, 0, TAU), K.lavD, [K.violetD, 0, 20, 40, 140, 0.7]); c.restore(); c.restore();
};
export const sea: World = {
  place: (f) => { const b = ballS(f), s = 0.032; return { x: b.x - 540 * s, y: b.y - 960 * s, s }; },
  draw: (c, f, e) => {
    const X = seaX(f), t = f - T.sea, o = cl((e.open - 0.12) / 0.88);
    field(c, lin(c, 0, 100, 0, 640, [0, K.aqua], [1, '#E9FBF4'])); disc(c, 250, 560, 210, al(K.yellowL, 0.7)); disc(c, 250, 560, 140, K.yellow);
    for (let i = 0; i < 4; i++) cloud(c, (((i * 460 + t * 3.2) % 1840) + 1840) % 1840 - 300, 500 - (i % 2) * 34, 0.8, K.white, K.aqua);
    const wave = (y0: number, amp: number, len: number, par: number, k: string | CanvasGradient, sh?: string) => { const p = () => { c.moveTo(-700, 4000); for (let x = -700; x <= 1800; x += 20) { const w = x + X * par; c.lineTo(x, y0 + amp * Math.sin(w / len + f / 16) + amp * 0.5 * Math.sin(w / (len * 0.43) + f / 9)); } c.lineTo(1800, 4000); c.closePath(); }; if (sh) vol(c, p, k, [sh, 540, y0 + 20, 540, y0 + 330, 0.7]); else { c.beginPath(); p(); c.fillStyle = k; c.fill(); } };
    // ship
    const sx = 1190 - t * 2.3; c.save(); c.translate(sx, 588 + 6 * Math.sin(f / 10)); c.scale(0.74, 0.74); c.rotate(Math.sin(f / 14) * 0.025);
    [[-90, K.coral], [-20, K.yellow], [50, K.lavD], [120, K.mint]].forEach(([x, k], i) => { box(c, x as number, -92, 66, 34, 4, k as string); if (i !== 2) box(c, x as number, -130, 66, 34, 4, [K.mint, K.coral, K.ink, K.yellow][i]); });
    vol(c, () => rr(c, -170, -170, 66, 120, 8), K.white, [K.lav, -160, -160, -100, -60, 0.6]); box(c, -164, -156, 54, 16, 4, K.ink); poly(c, [-230, -58, 230, -58, 190, 30, -190, 30], K.ink); poly(c, [-206, -10, 210, -10, 190, 30, -190, 30], K.coral); c.restore();
    wave(576, 13, 92, 0.35, '#7FDCCB'); wave(612, 12, 120, 0.5, '#46BDB3', K.teal); wave(830, 20, 190, 0.32, K.teal, '#118B8E'); wave(1080, 24, 230, 0.42, '#118B8E', K.tealD); 
    for (let i = 0; i < 6; i++) { const x = (((i * 290 + X * 0.2) % 1740) + 1740) % 1740 - 320; c.save(); c.globalAlpha = 0.14 + 0.05 * Math.sin(f / 15 + i); poly(c, [x, 610, x + 110, 610, x - 150, 1560, x - 400, 1560], K.white); c.restore(); }
    whale(c, f, 1130 - t * 5.4, 960 + 18 * Math.sin(f / 21), 0.92);
    for (let i = 0; i < 15; i++) { const g = Math.floor(i / 8); fish(c, f, (((i * 74 + g * 900 + rnd(i, 1) * 60 - t * (9 + g * 5)) % 2100) + 2100) % 2100 - 400, 1210 + g * -470 + rnd(i, 2) * 130 + 10 * Math.sin(f / 8 + i), 0.5 + rnd(i, 3) * 0.3, g ? K.yellow : K.coralL, g ? K.yellowD : K.coralD); }
    wave(1330, 26, 260, 0.62, K.tealD, K.tealDD);
    // far plants
    const flora = (par: number, y: number, s: number, seed: number) => { const stepX = 210; for (let i = 0; i < 12; i++) { const x = (((i * stepX - X * par * 1) % (12 * stepX)) + 12 * stepX) % (12 * stepX) - 560, k = [K.coral, K.lav, K.yellow, K.coralL, K.mint][Math.floor(rnd(i, seed) * 5)], h = (90 + rnd(i, seed + 1) * 150) * s, d = mixC(k, K.tealDD, 0.6); c.save(); c.translate(x, y + rnd(i, seed + 2) * 26); if (i % 3 === 0) for (let j = -2; j <= 2; j++) { const w = Math.sin(f / 13 + j + i) * 16; c.beginPath(); c.moveTo(j * 15 * s, 0); c.quadraticCurveTo(j * 26 * s + w * 0.3, -h * 0.6, j * 34 * s + w, -h * (1 - Math.abs(j) * 0.14)); c.strokeStyle = j % 2 ? d : k; c.lineWidth = 17 * s; c.lineCap = 'round'; c.stroke(); } else if (i % 3 === 1) vol(c, () => { c.moveTo(-60 * s, 6); c.bezierCurveTo(-120 * s, -h * 0.7, -30 * s, -h, 0, -h); c.bezierCurveTo(30 * s, -h, 120 * s, -h * 0.7, 60 * s, 6); c.closePath(); }, k, [d, -20 * s, -h * 0.8, 50 * s, 10, 0.85]); else for (let j = 0; j < 7; j++) disc(c, (rnd(j, i) - 0.5) * 130 * s, -rnd(j, i + 9) * h * 0.8, (14 + rnd(j, 3) * 20) * s, j % 2 ? k : d); c.restore(); } };
    // seabed scrolls right, the question runs left
    flora(1, 1540, 0.8, 11);
    vol(c, () => { c.moveTo(-700, 4000); for (let x = -700; x <= 1800; x += 20) c.lineTo(x, 1540 + 22 * Math.sin((x + X) / 210) + 12 * Math.sin((x + X) / 77)); c.lineTo(1800, 4000); c.closePath(); }, '#0F6266', [K.tealDD, 500, 1530, 520, 1900, 0.9]);
    // the cable: glass, ribs of steel, the question running inside
    const pts: number[] = []; for (let x = -200; x <= 1300; x += 20) pts.push(x, cableY(x + X));
    c.save(); c.translate(0, 34); line(c, pts, 150, al('#04282C', 0.5)); c.restore(); line(c, pts, 150, K.ink); line(c, pts, 126, '#CFF5EC'); line(c, pts, 100, '#8FE3D3');
    const b = ballS(f), pull = 1 - o; const tp: number[] = []; for (let x = b.x; x < b.x + 620; x += 20) tp.push(x, cableY(x + X)); c.save(); c.globalAlpha = 0.9 * pull; for (let i = 0; i < 6; i++) line(c, tp.slice(0, 2 + i * 10 + 10), 76 - i * 11, [al(K.coralXL, 0.5), al(K.coralL, 0.5), al(K.coral, 0.55), al(K.coral, 0.6), K.yellow, K.white][i]); c.restore();
    ball(c, b.x, b.y, 45, { ang: Math.PI, stretch: 0.16, spin: 0.35 * Math.sin(f / 5) });
    c.save(); c.translate(0, -44); line(c, pts, 11, al(K.white, 0.85)); c.restore();
    for (let i = -2; i < 9; i++) { const x = (((i * 250 - ((t * SPEED) * -1)) % 2250) + 2250) % 2250 - 500, y = cableY(x + X), a = Math.atan2(cableY(x + X + 10) - cableY(x + X - 10), 20); c.save(); c.translate(x, y); c.rotate(a); vol(c, () => rr(c, -26, -86, 52, 172, 14), K.ink, ['#555555', 0, 0, 0, -90, 0.8]); box(c, -8, -86, 16, 172, 4, K.yellow); c.restore(); }
    // near plants, large and quick
    flora(1.9, 2010, 2.3, 31);
    for (let i = 0; i < 26; i++) { const u = (rnd(i, 1) + f * (0.006 + rnd(i, 2) * 0.006)) % 1; ring(c, (((rnd(i, 3) * 1500 - X * 0.8) % 1500) + 1500) % 1500 - 200, mix(1600, 680, u), 7 + rnd(i, 4) * 15, 4, al(K.white, 0.6 * Math.sin(u * Math.PI))); }
    if (o > 0) { const R = 46 * outQ(cl(o * 1.6), 2), RR = R * mix(1, 0.86, o); [K.white, K.yellow].forEach((k, i) => disc(c, b.x, b.y, R * (1.22 - i * 0.1), k)); c.save(); c.beginPath(); c.arc(b.x, b.y, RR, 0, TAU); c.clip(); e.child(); c.restore(); }
  },
};

// ------------------------------------------------------------------ the tunnel of light
const wob = (f: number, z: number): [number, number] => [540 + Math.sin(f / 17 + z * 0.5) * 150 * z - Math.sin(f / 17) * 0, 1010 + Math.cos(f / 23 + z * 0.4) * 120 * z];
export const tunnel: World = {
  place: () => { const s = 0.03; return { x: 540 - 540 * s, y: 1010 - 960 * s, s }; },
  draw: (c, f, e) => {
    field(c, K.coralDD); const v = f * 0.29, N = 15, cols = [K.coralDD, K.coralD, '#EE5733', K.coral, '#EE5733', K.coralD];
    for (let i = 0; i <= N; i++) {
      const z = i + 1 - (v % 1), id = Math.floor(v) + i, R = 1900 * Math.exp(-z * 0.36), [x, y] = wob(f, (z / N) * 0.5), k = cols[id % 6];
      c.save(); c.translate(x, y); c.rotate(id * 0.35 + f * 0.012); const n = 10; vol(c, () => { for (let j = 0; j <= n; j++) { const a = (j / n) * TAU, q = R * (1 + 0.03 * (j % 2 ? 1 : -1)); j ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } c.closePath(); }, k); c.restore();
      if (R > 50) { c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); c.fillStyle = rad(c, x, y, R * 0.68, R * 1.02, [0, al(K.coralDD, 0)], [1, al('#6E1508', 0.6)]); c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore(); if (id % 3 === 0) ring(c, x, y, R * 0.985, R * 0.02, al(K.yellow, 0.95)); }
    }
    for (let i = 0; i < 64; i++) { const a = rnd(i, 1) * TAU, u = (rnd(i, 2) + f * (0.028 + rnd(i, 3) * 0.03)) % 1, r0 = 34 * Math.exp(u * 4), r1 = r0 * (1.22 + u * 0.5), z = 1 - u, [x, y] = wob(f, z * 0.5); line(c, [x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1], 1.5 + u * 13, al(i % 3 ? K.yellowL : K.white, cl(u * 4) * 0.95)); }
    const [gx, gy] = wob(f, 0.5); glow(c, gx, gy, 330, K.yellowL, 0.95); disc(c, gx, gy, 42, K.white);
    const o = cl((e.open - 0.12) / 0.88); if (o > 0) { const R = 55 * outQ(cl(o * 1.5), 2); [K.white, K.coral, K.white].forEach((k, i) => disc(c, 540, 1010, R * (1.42 - i * 0.14), k)); c.save(); c.beginPath(); c.arc(540, 1010, R, 0, TAU); c.clip(); e.child(); c.restore(); }
  },
};
/** The question flying ahead of the lens down the tunnel. */
export const tunnelBall = (f: number) => ({ x: 540 + 92 * Math.sin(f / 9), y: 1230 + 60 * Math.cos(f / 7), r: 74 });
