// The far side: data centre, hall, board, the arithmetic inside the chip; and the closing mark.
import { al, ball, box, burst, cl, cloud, Ctx, disc, field, font, glow, K, lin, line, mix, mixC, outQ, px, ring, rnd, rr, seg, shade, smooth, spring, TAU, text, vol, whip, World } from './engine';
import { T, track } from './timeline';

const fan = (c: Ctx, x: number, y: number, r: number, a: number) => {
  disc(c, x, y, r + 12, K.white); vol(c, () => c.arc(x, y, r, 0, TAU), K.violetD, [K.violet, x + r * 0.6, y + r * 0.6, x - r, y - r, 0.8]);
  c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.1, -r * 0.5, r * 0.5, -r * 0.94, r * 0.62, -r * 0.62); c.bezierCurveTo(r * 0.5, -r * 0.3, r * 0.2, -r * 0.1, 0, 0); c.closePath(); c.fillStyle = K.lavL; c.fill(); } c.restore();
  disc(c, x, y, r * 0.2, K.coral); ring(c, x, y, r * 0.62, 4, al(K.white, 0.4));
};
const tree = (c: Ctx, f: number, x: number, y: number, s: number, i: number) => { if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(f / 20 + i) * 0.02); box(c, -9, -90, 18, 96, 6, '#8A4B22'); vol(c, () => c.ellipse(0, -160, 70, 96, 0, 0, TAU), i % 2 ? K.mint : K.mintD, [K.mintDD, -20, -210, 56, -80, 0.8]); c.restore(); };
const DOOR = { x: 454, y: 1104, s: 0.16 };
const cable = (x: number) => 1640 + 30 * Math.sin(x / 150);
export const dc: World = {
  place: () => DOOR,
  draw: (c, f, e) => {
    const back = f > 860, up = (d: number) => (back ? 1 : spring(f, T.dc - 6 + d, 1.9, 8.5));
    field(c, K.yellow); c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, K.yellowD, 500, 600, 640, 1700, 0.55); c.restore();
    disc(c, 240, 700, 330 + 8 * Math.sin(f / 16), al(K.yellowL, 0.55)); disc(c, 240, 700, 200, al(K.cream, 0.7)); disc(c, 240, 700, 118, K.white);
    for (let i = 0; i < 3; i++) cloud(c, ((i * 560 + f * 0.8) % 1700) - 250, 590 + i * 90, 0.9, K.cream, K.yellowL);
    // hills, pylons
    vol(c, () => { c.moveTo(-600, 1460); c.bezierCurveTo(-200, 1130, 160, 1180, 480, 1300); c.bezierCurveTo(760, 1080, 1160, 1100, 1700, 1460); c.closePath(); }, '#E9A331', [K.orangeD, 300, 1150, 380, 1460, 0.8]);
    for (const [x, s, d] of [[110, 0.9, 2], [985, 1.1, 4]]) { const k = up(d) * s; if (k <= 0) continue; c.save(); c.translate(x, 1450); c.scale(k, k); line(c, [-54, 0, -12, -430, 12, -430, 54, 0], 9, K.ink); for (let i = 0; i < 6; i++) { const a = 54 - i * 8, y = -i * 72; line(c, [-a, y, a - 8, y - 72], 5, K.ink); line(c, [a, y, -a + 8, y - 72], 5, K.ink); } for (const y of [-420, -350]) line(c, [-96, y, 96, y], 9, K.ink); c.restore(); }
    line(c, [-300, 990, 23, 1072, 540, 1030, 879, 990, 1400, 1080], 4, al(K.ink, 0.7));
    // the building
    const b = up(4); c.save(); c.translate(540, 1450); c.scale(0.8 + 0.2 * b, b); c.translate(-540, -1450);
    for (const [x, h, d] of [[210, 96, 6], [420, 128, 8], [640, 96, 9], [850, 128, 10]]) { const k = up(d), y = 940 - h * k; for (let i = 0; i < 4; i++) { const t = (f / 46 + i / 4 + x * 0.013) % 1; c.globalAlpha = 0.8 * Math.sin(t * Math.PI) * cl(k); disc(c, x + t * 50 + Math.sin(i * 2 + f / 20) * 12, y - 26 - t * 190, 20 + t * 46, K.white); c.globalAlpha = 1; } c.beginPath(); c.ellipse(x, y - 4, 62, 15, 0, 0, TAU); c.fillStyle = K.ink; c.fill(); for (let i = 0; i < 3; i++) { const a = f * 0.7 + (i * TAU) / 3; line(c, [x, y - 6, x + Math.cos(a) * 52, y - 6 + Math.sin(a) * 11], 9, K.lavL); } vol(c, () => rr(c, x - 84, y, 168, h * k + 30, 12), K.white, [K.lav, x - 40, y, x + 90, y + 130, 0.8]); box(c, x - 92, y - 4, 184, 18, 7, K.coral); for (let i = 0; i < 6; i++) box(c, x - 66 + i * 24, y + 32, 10, Math.max(0, h * k - 44), 4, K.lavD); }
    vol(c, () => rr(c, 70, 940, 940, 540, 22), K.white, [K.lavL, 400, 1000, 1080, 1420, 0.95]); box(c, 46, 926, 988, 44, 14, K.coral); box(c, 46, 960, 988, 12, 4, al(K.coralDD, 0.6));
    for (let i = 0; i < 26; i++) box(c, 84 + i * 36, 984, 7, 456, 3, al(K.lav, 0.4));
    for (const x of [240, 840]) for (const y of [1126, 1318]) fan(c, x, y, 78, f * (0.55 + 0.1 * (y > 1200 ? 1 : 0)) * (x > 500 ? -1 : 1));
    for (let i = 0; i < 6; i++) disc(c, 432 + i * 43, 1034, 11, (Math.floor(f / 5) + i) % 3 ? K.mint : K.yellow);
    box(c, 432, 1080, 216, 372, 20, K.ink); c.save(); c.beginPath(); rr(c, 454, 1104, 172.8, 346, 8); c.clip(); c.fillStyle = K.lav; c.fillRect(400, 1000, 300, 500); e.child(); c.restore(); c.restore();
    // the ground, cut open: the cable comes in underneath
    c.fillStyle = K.mint; c.fillRect(-3000, 1446, 8000, 40); c.fillStyle = K.mintL; c.fillRect(-3000, 1446, 8000, 10); vol(c, () => c.rect(-3000, 1482, 8000, 4000), '#B4642C', ['#6E3320', 500, 1500, 540, 1960, 0.95]);
    for (let i = 0; i < 34; i++) { const x = rnd(i, 1) * 1500 - 200, y = 1520 + rnd(i, 2) * 460; c.beginPath(); c.ellipse(x, y, 12 + rnd(i, 3) * 26, 8 + rnd(i, 4) * 12, rnd(i, 5), 0, TAU); c.fillStyle = i % 3 ? '#8E4824' : '#D08A4C'; c.fill(); }
    const run: number[] = []; for (let x = 1500; x >= 640; x -= 20) run.push(x, cable(x)); run.push(560, 1640, 540, 1600, 540, 1452); line(c, run, 78, K.ink); line(c, run, 56, '#CFF5EC'); line(c, run, 40, '#8FE3D3');
    if (!back) for (let i = 2; i >= 0; i--) { const t = whip(seg(f, T.dc + 8 + i * 5, T.dc + 58 + i * 5), 1.5), q = along(run, t); if (t > 0 && t < 1) { if (i) disc(c, q[0], q[1], 24 - i * 6, i === 1 ? K.coral : K.yellow); else ball(c, q[0], q[1], 34, { spin: 0.35 * Math.sin(f / 5) }); } }
    if (!back) { const h = T.dc + 57; burst(c, f, h, 540, 1440, 190, [K.white, K.coral, K.yellowL], 10, 14); }
    [[-20, 1470, 1.1], [60, 1480, 0.8], [1010, 1474, 1.15], [1090, 1480, 0.9]].forEach(([x, y, s], i) => tree(c, f, x, y, s * up(8 + i * 2), i));
  },
};
/** Point at fraction t along a polyline. */
const along = (p: number[], t: number): [number, number, number] => {
  let L = 0; for (let i = 2; i < p.length; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); let s = t * L;
  for (let i = 2; i < p.length; i += 2) { const d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s <= d) { const u = d ? s / d : 0; return [mix(p[i - 2], p[i], u), mix(p[i - 1], p[i + 1], u), Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2])]; } s -= d; }
  return [p[p.length - 2], p[p.length - 1], 0];
};

// ------------------------------------------------------------------ hall of racks
const END = { x: 453.6, y: 756, s: 0.16 };
export const hall: World = {
  place: () => END,
  draw: (c, f, e) => {
    const X = 540, Y = 900, P = (x: number, y: number, z: number): [number, number] => [X + x / z, Y + y / z], ZE = 5.6;
    field(c, K.lav); const go = f > 860 ? f * 0.02 : 0.9 * smooth(seg(f, T.hall - 14, T.board + 6)) + f * 0.012;
    const quad = (a: [number, number], b: [number, number], d: [number, number], g: [number, number], k: string | CanvasGradient) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...g); c.closePath(); c.fillStyle = k; c.fill(); };
    const Zn = 0.22;
    quad(P(-560, 760, Zn), P(560, 760, Zn), P(560, 760, ZE), P(-560, 760, ZE), lin(c, 0, Y + 100, 0, 1920, [0, K.violet], [1, K.violetD])); quad(P(-560, -700, Zn), P(560, -700, Zn), P(560, -700, ZE), P(-560, -700, ZE), lin(c, 0, Y - 100, 0, 0, [0, K.lavL], [1, K.lav]));
    quad(P(-560, -700, ZE), P(560, -700, ZE), P(560, 760, ZE), P(-560, 760, ZE), K.violetD);
    // floor tiles and ceiling lights slide past
    for (let i = 0; i < 16; i++) { const z = Zn + (((i * 0.5 - go * 1.4) % 8) + 8) % 8; if (z > ZE) continue; line(c, [...P(-560, 760, z), ...P(560, 760, z)], 5 / z, al(K.lav, 0.4)); if (i % 2 === 0) { const z2 = Math.min(ZE, z + 0.5); quad(P(-90, -698, z), P(90, -698, z), P(90, -698, z2), P(-90, -698, z2), K.white); } }
    for (const x of [-300, -100, 100, 300]) line(c, [...P(x, 760, Zn), ...P(x, 760, ZE)], 4, al(K.lav, 0.35));
    { const w = 230; quad(P(-w, 758, Zn), P(w, 758, Zn), P(w, 758, ZE), P(-w, 758, ZE), al(K.coral, 0.18 + 0.1 * Math.sin(f / 5))); }
    // racks, far to near
    for (let i = 13; i >= 0; i--) { const z1 = 0.12 + (((i * 0.62 - go * 1.4) % 8.68) + 8.68) % 8.68, z2 = z1 + 0.56; if (z1 > ZE) continue; const zz = Math.max(0.2, z1), ze = Math.min(ZE, z2); if (ze <= zz) continue; const id = i; for (const s of [-1, 1]) {
      quad(P(s * 560, -560, zz), P(s * 560, -560, ze), P(s * 560, 750, ze), P(s * 560, 750, zz), mixC(['#4B3590', '#56409E', '#43307F'][id % 3], K.lav, cl(zz / ZE) * 0.5));
      const rail = (z: number) => line(c, [...P(s * 556, -560, z), ...P(s * 556, 750, z)], 11 / z, al(K.lavL, 0.75)); rail(ze - 0.01); if (z1 > 0.2) rail(zz + 0.01);
      for (let r = 0; r < 10; r++) { const y = -500 + r * 122; quad(P(s * 552, y, zz + 0.05), P(s * 552, y, ze - 0.05), P(s * 552, y + 84, ze - 0.05), P(s * 552, y + 84, zz + 0.05), K.violetD); for (let q = 0; q < 5; q++) { const z = mix(z1 + 0.09, z2 - 0.09, q / 4); if (z < 0.24 || z > ZE - 0.05) continue; const h = rnd(id * 10 + r, q + s * 3), on = Math.sin(f * (0.25 + h * 0.6) + h * 20) > -0.3; const [lx, ly] = P(s * 548, y + 42, z); if (on) c.globalAlpha = 1; else c.globalAlpha = 0.25; c.beginPath(); c.ellipse(lx, ly, 9 / z, 13 / z, 0, 0, TAU); c.fillStyle = h > 0.72 ? K.coral : h > 0.45 ? K.yellow : K.mint; c.fill(); c.globalAlpha = 1; } } } }
    // the machine at the end
    glow(c, X, Y, 330, K.mintL, 0.55); box(c, END.x - 22, END.y - 24, 173 + 44, 307 + 48, 14, K.ink); box(c, END.x - 12, END.y - 14, 173 + 24, 307 + 28, 8, K.mintL); c.save(); c.beginPath(); rr(c, END.x, END.y, 172.8, 307.2, 4); c.clip(); e.child(); c.restore();
    if (f < 860) { const t = seg(f, T.hall + 2, T.board - 6), z = 0.5 * 9 ** outQ(t, 1.5), w = Math.sin(f / 6) * 90 * (1 - t); if (t > 0 && t < 1) { const [bx, by] = P(w, 330 * (1 - t), z); for (let i = 5; i > 0; i--) { const zb = z / (1 + i * 0.09), [tx, ty] = P(w * (1 - i * 0.05), 330 * (1 - t) + i * 10, zb); disc(c, tx, ty, 52 / zb, al(i % 2 ? K.yellow : K.coralL, 0.16)); } ball(c, bx, by, 62 / z, { spin: 0.35 * Math.sin(f / 5) }); } }
  },
};

// ------------------------------------------------------------------ board
const DIE = { x: 410.4, y: 790.4, s: 0.24 };
const routes: number[][] = [];
for (let i = 0; i < 9; i++) { const y = 740 + i * 70, o = Math.abs(i - 4) * 34, y0 = y + (i - 4) * 62; routes.push([-240, y0, 60 + o, y0, 60 + o + Math.abs(y0 - y), y, 300, y]); routes.push([1320, y0, 1020 - o, y0, 1020 - o - Math.abs(y0 - y), y, 780, y]); }
for (let i = 0; i < 6; i++) { const x = 340 + i * 80, x0 = x + (i - 2.5) * 90, d = Math.abs(x0 - x); routes.push([x0, 2300, x0, 1560 + d, x, 1560, x, 1350]); routes.push([x0, 505 - d * 0.3, x0, 640 - d, x, 640, x, 690]); }
export const board: World = {
  place: () => DIE,
  draw: (c, f, e) => {
    const back = f > 860;
    field(c, K.mint); c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, K.mintD, 480, 700, 640, 2100, 0.8); c.restore();
    for (let i = -6; i < 24; i++) line(c, [-400 + i * 92, -400, -400 + i * 92 + 700, 300, -400 + i * 92 + 700, 2400], 4, al(K.mintDD, 0.13));
    routes.forEach((r) => { line(c, r, 18, al(K.mintDD, 0.5)); line(c, r, 9, K.mintL); });
    routes.forEach((r) => { if (r[1] > 300 && r[1] < 520 && r[0] > 0 && r[0] < 1080) { disc(c, r[0], r[1], 15, K.mintL); disc(c, r[0], r[1], 7, K.mintDD); } });
    routes.forEach((r, i) => { for (let k = 0; k < 2; k++) { const t = (f * 0.021 + rnd(i, k) + k * 0.5) % 1, q = along(r, t), b = along(r, Math.max(0, t - 0.07)); line(c, [b[0], b[1], q[0], q[1]], 13, al(K.yellow, 0.9)); disc(c, q[0], q[1], 15, K.white); disc(c, q[0], q[1], 10, K.coral); } });
    // small parts
    const chip = (x: number, y: number, w: number, h: number, k: string) => { for (let i = 0; i < Math.floor(w / 26); i++) { box(c, x + 12 + i * 26, y - 14, 12, h + 28, 3, K.cream); } box(c, x + 10, y + 14, w, h, 12, al(K.mintDD, 0.55)); vol(c, () => rr(c, x, y, w, h, 12), k, [K.ink, x, y, x + w, y + h * 1.3, 0.5]); disc(c, x + 22, y + 22, 7, al(K.white, 0.7)); };
    chip(36, 1560, 190, 150, K.violetD); chip(862, 1590, 170, 170, K.violetD); chip(-40, 500, 150, 110, K.ink); chip(980, 470, 160, 130, K.ink);
    for (let i = 0; i < 8; i++) { const x = 286 + (i % 4) * 150, y = 1650 + Math.floor(i / 4) * 130; disc(c, x + 8, y + 12, 38, al(K.mintDD, 0.5)); vol(c, () => c.arc(x, y, 38, 0, TAU), i % 3 ? K.yellow : K.lav, [i % 3 ? K.yellowD : K.lavD, x - 14, y - 16, x + 30, y + 34, 0.9]); disc(c, x, y, 22, al(K.white, 0.55)); }
    // the package
    box(c, 324, 722, 480, 660, 30, al(K.mintDD, 0.6)); vol(c, () => rr(c, 300, 690, 480, 660, 30), '#1F6F55', ['#0F3F31', 420, 760, 800, 1380, 0.8]); ring(c, 330, 720, 8, 5, K.yellow);
    for (let i = 0; i < 15; i++) { box(c, 306, 712 + i * 42, 9, 20, 3, K.yellow); box(c, 765, 712 + i * 42, 9, 20, 3, K.yellow); }
    for (const x of [322, 686]) for (let i = 0; i < 3; i++) { const y = 776 + i * 166; vol(c, () => rr(c, x, y, 72, 148, 8), K.ink, ['#5A5A5A', x + 60, y + 100, x - 10, y - 20, 0.8]); const on = (Math.floor(f / 4) + i + (x > 500 ? 1 : 0)) % 3 === 0; for (let j = 0; j < 4; j++) box(c, x + 14, y + 22 + j * 28, 44, 8, 3, on ? K.yellow : '#6A6A6A'); }
    glow(c, 540, 1020, 420, K.coralL, 0.5 + 0.18 * Math.sin(f / 4)); box(c, 398, 778, 284, 486, 12, K.yellow); c.save(); c.beginPath(); rr(c, 410, 790, 259.5, 461, 4); c.clip(); e.child(); c.restore();
    if (!back) {
      // the metal lid comes up at the lens
      const t = seg(f, T.board + 14, T.board + 34); if (t < 1) { const z = Math.exp(1.7 * t ** 2.2), k = smooth(cl(t * 1.6)); c.save(); c.globalAlpha = 1 - t ** 5; c.translate(540, 1020 - 500 * t ** 2.2); c.rotate(-0.34 * t ** 1.6); c.scale(z, z); box(c, -210 + 40 * k, -300 + 60 * k, 440, 600, 26, al('#0B2F25', 0.45 * (1 - 0.6 * k))); vol(c, () => rr(c, -220, -310, 440, 600, 26), K.lavL, [K.lavD, -60, -260, 260, 330, 0.75], [K.white, 0, 0, -210, -320, 0.85]); c.beginPath(); rr(c, -196, -286, 392, 552, 16); c.strokeStyle = al(K.white, 0.8); c.lineWidth = 5; c.stroke(); text(c, 'شريحة', 0, 18, 116, K.violetD); for (let i = 0; i < 3; i++) box(c, -90, 80 + i * 26, 180 - i * 46, 10, 5, al(K.violetD, 0.5)); c.restore(); }
      const u = whip(seg(f, T.board + 26, T.board + 62), 1.6), r = [1320, 1120, 960, 1120, 860, 1020, 540, 1020], q = along(r, u); if (u > 0 && u < 1) ball(c, q[0], q[1], 48, { spin: 0.35 * Math.sin(f / 5) }); burst(c, f, T.board + 60, 540, 1020, 520, [K.white, K.coral, K.yellow], 16, 20);
    }
  },
};

// ------------------------------------------------------------------ inside the chip: one operation, then all of them
const PITCH = 92, CY = 1010;
const zoom = (f: number) => Math.exp(track(f, [[T.core - 20, 0], [T.core + 2, Math.log(1.12)], [T.cell, Math.log(8.4), 2.2], [T.many - 4, Math.log(9.1)], [T.many + 34, Math.log(0.4), 2.3], [T.implode + 20, Math.log(0.3)]]));
type Skin = { field: string; deep: string; cells: string[]; ink: string };
const SKINS: Skin[] = [
  { field: K.coral, deep: K.coralD, cells: [K.coralL, '#FF8262', K.coralXL, K.white], ink: K.ink },
  { field: K.mint, deep: K.mintD, cells: ['#66C9A0', K.mintL, '#58C096', K.white], ink: K.ink },
  { field: K.lav, deep: K.lavD, cells: [K.lavL, '#B9A1DB', '#C6B2E4', K.white], ink: K.ink },
  { field: K.yellow, deep: K.yellowD, cells: [K.yellowL, '#F8C963', K.cream, K.white], ink: K.ink },
];
const op = (i: number, j: number, n: number) => { const a = Math.round(1 + rnd(i * 7 + n, j) * 8) / 10, b = Math.round(1 + rnd(j * 5 + n, i + 3) * 8) / 10, plus = (n + i + j) % 3 === 0; return { a: a.toFixed(1), b: b.toFixed(1), s: plus ? '+' : '×', r: (plus ? a + b : a * b).toFixed(plus ? 1 : 2) }; };
export const cells = (c: Ctx, f: number, z: number, sk: Skin, gather: number, spin = 1) => {
  field(c, sk.field); c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, sk.deep, 500, 800, 620, 2200, 0.7); c.restore();
  const p = PITCH * z, wide = px() < 0.96 ? 2.9 : 1, nx = Math.ceil((700 * wide) / p) + 1, ny = Math.ceil(1100 / p) + 1, seen = p * px();
  const mx = Math.min(nx, wide > 1 ? 40 : 34), my = Math.min(ny, 56);
  for (let j = -my; j <= my; j++) for (let i = -mx; i <= mx; i++) {
    const h = rnd(i + 50, j + 90), R = Math.hypot(i, j) * p; let x = i * p, y = j * p, s = 1, rot = 0;
    if (gather > 0) { const d = cl(R / 1150) * 0.42, g = whip(cl((gather - d) / 0.58), 1.9); if (g >= 1) continue; const a = Math.atan2(y, x) + 2.2 * g * spin, r = R * (1 - g); x = Math.cos(a) * r; y = Math.sin(a) * r; s = 1 - 0.72 * g; rot = g * 3; }
    const per = i === 0 && j === 0 ? 11 : 9 + Math.floor(h * 16), t = f / per + h * 30, n = Math.floor(t), fr = t - n;
    const wv = Math.sin(Math.hypot(i, j) * 0.55 - f * 0.34), hot = i === 0 && j === 0 ? 1 : wv > 0.82 ? 1 : 0;
    const k = hot ? (h > 0.5 || (i === 0 && j === 0) ? K.white : K.yellow) : sk.cells[Math.floor(rnd(i + n * 0.13, j) * 3)], q = p * 0.9 * s;
    c.save(); c.translate(540 + x, CY + y); if (rot) c.rotate(rot);
    if (seen > 60) { box(c, -q / 2 + q * 0.03, -q / 2 + q * 0.05, q, q, q * 0.17, al(sk.deep, 0.55)); vol(c, () => rr(c, -q / 2, -q / 2, q, q, q * 0.17), k, ...(seen > 200 ? [[sk.deep, 0, 0, q * 0.55, q * 0.75, 0.28] as [string, number, number, number, number, number]] : [])); } else box(c, -q / 2, -q / 2, q, q, q * 0.2, k);
    const m = op(i, j, n), flip = fr < 0.22 ? outQ(fr / 0.22, 2) : 1;
    if (seen > 190) { c.beginPath(); rr(c, -q / 2, -q / 2, q, q, q * 0.17); c.clip(); c.translate(0, (1 - flip) * q * 0.5); c.globalAlpha *= flip; text(c, m.a, -q * 0.27, -q * 0.09, q * 0.2, sk.ink); text(c, m.s, 0, -q * 0.095, q * 0.21, K.coral === sk.field ? K.coralD : sk.deep); text(c, m.b, q * 0.27, -q * 0.09, q * 0.2, sk.ink); box(c, -q * 0.36, -q * 0.005, q * 0.72, q * 0.018, 4, al(sk.ink, 0.22)); text(c, m.r, 0, q * 0.33, q * 0.35, sk.ink); }
    else if (seen > 17) { c.font = font(q * 0.42); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.direction = 'ltr'; c.fillStyle = al(sk.ink, 0.86); c.fillText(m.r, 0, q * 0.15 + (1 - flip) * q * 0.3); }
    c.restore();
  }
};
export const core: World = { draw: (c, f) => { const g = f > T.word + 2 ? 1 : seg(f, T.implode, T.word + 2); cells(c, f, f > T.word + 4 ? 0.3 : zoom(f), SKINS[0], g); if (f >= T.implode) { const t = seg(f, T.implode, T.word); glow(c, 540, CY, 300 + 500 * t, K.white, 0.75 * t * (1 - seg(f, T.word + 4, T.word + 26))); for (let i = 0; i < 4; i++) { const u = (f / 24 + i / 4) % 1; if (f > T.word) ring(c, 540, CY, 300 + u * 900, 26 * (1 - u), al(K.coralXL, 0.6 * (1 - u))); } } } };
/** The same arithmetic, seen inside the empty slot of the next word. Each word has its own colour. */
export const again: World = { draw: (c, f) => { const n = T.loop.reduce((a, l, i) => (f >= l - 6 ? i : a), 0), l = T.loop[n]; cells(c, f + n * 77, mix(0.62, 0.44, seg(f, l, l + 20)), SKINS[n + 1], seg(f, l + 10, l + 22), n % 2 ? -1 : 1); } };

// ------------------------------------------------------------------ the mark: the whole film was inside its O
type Glyph = { t: string; k: string; x: number; w: number };
let layout: { g: Glyph[]; size: number; cap: number; ox: number; r: number } | null = null;
const MY = 960;
const measure = (c: Ctx) => {
  if (layout) return layout; const L = [['A', K.coral], ['I', K.yellow], ['O', K.mint], ['L', K.lav], ['O', K.orange], ['G', K.coral], ['Y', K.mint]], base = 200; c.font = font(base); c.textAlign = 'left'; c.direction = 'ltr'; const cap = c.measureText('L').actualBoundingBoxAscent, gap = 14;
  const ws = L.map(([t]) => (t === 'O' ? cap * 1.04 : c.measureText(t).actualBoundingBoxRight + c.measureText(t).actualBoundingBoxLeft)), tot = ws.reduce((a, b) => a + b + gap, -gap), k = 860 / tot; let x = 540 - 430;
  const g = L.map(([t, col], i) => { const w = ws[i] * k, o = { t, k: col, x: x + w / 2, w }; x += w + gap * k; return o; }); layout = { g, size: base * k, cap: cap * k, ox: g[2].x, r: (cap * k * 1.04) / 2 }; return layout;
};
let probe: Ctx | null = null;
const lay = () => { probe ??= document.createElement('canvas').getContext('2d')!; return measure(probe); };
export const mark: World = {
  place: () => { const { ox, r } = lay(), s = (r * 0.62) / 1110; return { x: ox - 540 * s, y: MY - 960 * s, s }; },
  draw: (c, f, e) => {
    const { g, size, cap, r } = lay(), th = r * 0.42; field(c, K.white);
    for (let i = 0; i < 3; i++) { const u = seg(f, T.mark - 2 + i * 3, T.mark + 30 + i * 3); if (u > 0 && u < 1) ring(c, g[2].x, MY, 40 + 1500 * outQ(u, 2.6), 170 * (1 - u) ** 1.6, [K.coral, K.yellow, K.lav][i]); }
    g.forEach((o, i) => {
      const d = Math.abs(i - 2), at = T.mark + 1 + d * 2.6, p = i === 2 ? 1 : spring(f, at, 2, 8); if (p <= 0) return; const dir = i < 2 ? -1 : 1;
      c.save(); c.translate(o.x + dir * (1 - p) * -90, MY + (1 - p) * 150); c.rotate((1 - p) * dir * 0.5); c.scale(Math.max(0, p), Math.max(0, p));
      if (o.t === 'O') { ring(c, 0, 0, r - th / 2, th, o.k); } else { c.font = font(size); c.textAlign = 'left'; c.direction = 'ltr'; c.textBaseline = 'alphabetic'; const m = c.measureText(o.t); c.fillStyle = o.k; c.fillText(o.t, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, cap / 2); } c.restore();
    });
    const shut = 1 - whip(seg(f, T.mark + 16, T.mark + 30), 2); if (shut > 0) { const R = (r - th) * 1.02 * shut; c.save(); c.beginPath(); c.arc(g[2].x, MY, R, 0, TAU); c.clip(); c.fillStyle = K.coral; c.fill(); e.child(); c.restore(); if (e.open > 0.02) ring(c, g[2].x, MY, r - th / 2, th, K.mint); }
    burst(c, f, T.mark + 29, g[2].x, MY, 120, [K.coral, K.yellow, K.mint], 10, 14);
  },
};
