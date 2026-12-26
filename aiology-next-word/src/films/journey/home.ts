// The home side: phone, room, building, city. Each world is 1080x1920 and holds the previous one inside it.
import { al, box, burst, cl, cloud, Ctx, disc, Env, field, glow, K, lin, line, mix, outQ, poly, px, ring, rnd, rr, seg, shade, spring, TAU, text, vol, World } from './engine';
import { T } from './timeline';

export const BTN = { x: 540, y: 1330, r: 190 };
export const Q = 'آكل إيه النهارده؟';
/** Where each word of the answer lives in the chat (right-aligned lines, reading right to left). */
export const SLOTS = [
  { w: 'كشري', x: 814, y: 905, bw: 320 }, { w: 'بالدقة', x: 462, y: 905, bw: 340 },
  { w: 'والشطة', x: 789, y: 1085, bw: 370 }, { w: 'يا نجم', x: 415, y: 1085, bw: 330 },
];
export const SLOT_H = 150, WORD = 98;
const turnOf = (f: number) => { const n = T.loop.findIndex((l) => f < l + 22); return SLOTS[n < 0 ? 3 : n + 1]; };

const plane = (c: Ctx, x: number, y: number, s: number, color: string, fold: string) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.12);
  poly(c, [-74, 8, 80, -66, 22, 78, -4, 26], color); poly(c, [-4, 26, 80, -66, -22, 20, -26, 62], fold); c.restore();
};
const thumb = (c: Ctx, x: number, y: number, rot: number) => {
  c.save(); c.translate(x, y); c.rotate(rot);
  const body = () => { c.moveTo(-150, 1200); c.bezierCurveTo(-156, 800, -118, 520, -138, 330); c.bezierCurveTo(-156, 160, -128, -12, 0, -12); c.bezierCurveTo(128, -12, 156, 160, 138, 330); c.bezierCurveTo(118, 520, 156, 800, 150, 1200); c.closePath(); };
  c.save(); c.translate(38, 34); c.beginPath(); body(); c.fillStyle = al(K.coralDD, 0.38); c.fill(); c.restore();
  vol(c, body, K.skin, [K.skinD, -40, 200, 170, 260, 0.95], [K.skinL, -40, 120, -190, 60, 0.55]);
  vol(c, () => rr(c, -82, 26, 164, 196, 78), K.skinL, [K.skin, -10, 80, 70, 230, 0.8]);
  c.beginPath(); c.ellipse(0, 214, 58, 26, 0, Math.PI, TAU); c.fillStyle = al(K.white, 0.45); c.fill();
  c.beginPath(); c.moveTo(-52, 58); c.quadraticCurveTo(-64, 110, -58, 160); c.strokeStyle = al(K.white, 0.7); c.lineWidth = 12; c.lineCap = 'round'; c.stroke();
  for (const [yy, w] of [[372, 74], [404, 96], [436, 70]]) { c.beginPath(); c.moveTo(-w, yy); c.quadraticCurveTo(0, yy + 22, w, yy); c.strokeStyle = al(K.skinD, 0.75); c.lineWidth = 8; c.stroke(); }
  vol(c, () => rr(c, -190, 740, 380, 700, 40), K.mint, [K.mintD, -60, 800, 200, 860, 0.9]);
  vol(c, () => rr(c, -204, 716, 408, 92, 40), K.mintL, [K.mint, -60, 740, 200, 780, 0.9]);
  c.restore();
};

/** Bowl of koshari, the answer you can eat. */
const bowl = (c: Ctx, f: number, x: number, y: number, s: number) => {
  if (s <= 0.01) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.ellipse(16, 206, 270, 40, 0, 0, TAU); c.fillStyle = al(K.coralDD, 0.42); c.fill();
  vol(c, () => { c.moveTo(-290, -6); c.bezierCurveTo(-276, 150, -150, 210, 0, 210); c.bezierCurveTo(150, 210, 276, 150, 290, -6); c.closePath(); }, K.white, [K.lav, -60, 20, 240, 200, 0.75]);
  for (let i = -5; i <= 5; i++) { c.save(); c.translate(i * 48, 74 - i * i * 1.6); c.rotate(-i * 0.07 + Math.PI / 4); box(c, -14, -14, 28, 28, 6, i % 2 ? K.mint : K.coral); c.restore(); }
  c.beginPath(); c.ellipse(0, -6, 290, 66, 0, 0, TAU); c.fillStyle = K.cream; c.fill();
  c.save(); c.beginPath(); c.ellipse(0, -10, 258, 52, 0, 0, TAU); c.fillStyle = '#C8803F'; c.fill(); c.restore();
  vol(c, () => { c.moveTo(-250, -8); c.bezierCurveTo(-200, -96, -90, -160, 10, -158); c.bezierCurveTo(120, -156, 206, -88, 250, -8); c.bezierCurveTo(150, 34, -150, 34, -250, -8); }, '#E3A55A', [K.orangeD, -60, -120, 180, 20, 0.9]);
  for (let i = 0; i < 46; i++) { const a = rnd(i, 1) * Math.PI, r = Math.sqrt(rnd(i, 2)), px0 = Math.cos(a) * 226 * r, py = -8 - Math.sin(a) * 128 * r; c.save(); c.translate(px0, py); c.rotate(rnd(i, 3) * 3); if (i % 3 === 0) { c.beginPath(); c.arc(0, 0, 17, 0.4, Math.PI + 0.6); c.strokeStyle = i % 2 ? K.yellowL : K.cream; c.lineWidth = 11; c.lineCap = 'round'; c.stroke(); } else if (i % 3 === 1) disc(c, 0, 0, 10, '#6B3B22'); else box(c, -16, -4, 32, 8, 4, K.cream); c.restore(); }
  vol(c, () => { c.moveTo(-120, -112); c.bezierCurveTo(-90, -190, 90, -196, 130, -108); c.bezierCurveTo(150, -66, 96, -78, 84, -46); c.bezierCurveTo(70, -20, 40, -74, 8, -58); c.bezierCurveTo(-30, -40, -40, -84, -78, -66); c.bezierCurveTo(-112, -52, -132, -84, -120, -112); }, K.coral, [K.coralDD, -30, -170, 70, -50, 0.85]);
  for (let i = 0; i < 9; i++) { c.save(); c.translate(-84 + i * 21, -134 - 24 * Math.sin((i / 8) * Math.PI) + 10 * rnd(i, 9)); c.rotate(rnd(i, 4) * 3); c.beginPath(); c.arc(0, 0, 13, 0, 4.4); c.strokeStyle = '#7A3E1E'; c.lineWidth = 7; c.stroke(); c.restore(); }
  for (let i = 0; i < 3; i++) { const t = (f * 0.016 + i / 3) % 1, y0 = -190 - t * 150; c.beginPath(); c.moveTo(-80 + i * 80, y0); c.bezierCurveTo(-50 + i * 80, y0 - 34, -110 + i * 80, y0 - 62, -80 + i * 80, y0 - 100); c.strokeStyle = al(K.white, 0.75 * Math.sin(t * Math.PI)); c.lineWidth = 15; c.lineCap = 'round'; c.stroke(); }
  c.restore();
};

const chat = (c: Ctx, f: number, e: Env) => {
  // the question, sent
  const qi = f > 700 ? 1 : 0; if (!qi) return;
  c.save(); c.translate(1000, 690); box(c, -530, -66, 530, 132, 44, K.coralDD); text(c, Q, -40, 20, 60, K.white, 'right'); c.restore();
  // the answer bubble opens as the words need it
  const two = spring(f, T.loop[1] - 16, 2.1, 10), h = mix(210, 390, two), o = spring(f, T.home - 8, 2.1, 10);
  c.save(); c.translate(540, 905); c.scale(0.7 + 0.3 * o, 0.7 + 0.3 * o); c.translate(-540, -905);
  box(c, 92, 816, 928, h, 64, al(K.coralDD, 0.35)); vol(c, () => rr(c, 80, 800, 928, h, 64), K.white, [K.coralXL, 540, 800 + h * 0.3, 640, 800 + h * 1.5, 0.6]);
  SLOTS.forEach((s, i) => {
    const land = i ? T.loop[i - 1] + 21 - i * 3 : T.home;
    if (i > 1 && two < 0.6) return;
    if (f < land) { const n = SLOTS.findIndex((_, j) => f < (j ? T.loop[j - 1] + 21 - j * 3 : T.home)) === i; box(c, s.x - s.bw / 2, s.y - SLOT_H / 2, s.bw, SLOT_H, 34, n ? K.coralXL : '#FBE9E3'); if (n && f % 16 < 8) box(c, s.x + s.bw / 2 - 34, s.y - 46, 10, 92, 5, K.coral); }
    else { const p = i ? spring(f, land - 1, 2.3, 8) : 1 + 0.06 * Math.sin(Math.PI * seg(f, land, land + 7)); c.save(); c.translate(s.x, s.y); c.scale(p, p); if (f < land + 26) box(c, -s.bw / 2, -SLOT_H / 2, s.bw, SLOT_H, 34, al(K.mint, 0.9 * (1 - seg(f, land + 8, land + 26)))); text(c, s.w, 0, 34, WORD, f < land + 14 ? K.white : K.ink); c.restore(); }
  });
  c.restore();
  if (e.open > 0) { const s = turnOf(f), q = 34 * (1 - e.open); c.save(); c.beginPath(); rr(c, s.x - s.bw / 2, s.y - SLOT_H / 2, s.bw, SLOT_H, q); c.clip(); e.child(); c.restore(); }
  bowl(c, f, 540, 1560, spring(f, T.bowl, 1.9, 7) * 1.08);
  burst(c, f, T.bowl - 1, 540, 1500, 520, [K.yellow, K.white, K.coralXL], 18, 22);
};

export const phone: World = {
  draw: (c, f, e) => {
    field(c, K.coral);
    c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, K.coralD, 300, 900, 760, 2500, 0.75); c.restore();
    disc(c, 540, 1330, 980 + 10 * Math.sin(f / 22), al(K.coralL, 0.34)); disc(c, 540, 1330, 640 + 14 * Math.sin(f / 18 + 1), al(K.coralL, 0.36));
    if (f > 700) { chat(c, f, e); return; }
    // hook: one enormous send button and the thumb coming down on it
    const dn = whip(seg(f, 1, T.press), 2), up = seg(f, T.press + 3, T.press + 14), hit = f >= T.press - 1 ? 1 - outQ(seg(f, T.press + 2, T.press + 14), 3) : 0;
    const { x, y, r } = BTN;
    disc(c, x + 24, y + 54, r, al(K.coralDD, 0.42)); disc(c, x, y + 34, r, K.yellowD);
    const by = y + 32 * hit;
    vol(c, () => c.arc(x, by, r, 0, TAU), K.yellow, [K.yellowD, x - 60, by - 60, x + 130, by + 190, 0.8], [K.cream, x - 20, by - 40, x - 130, by - 190, 0.75]);
    ring(c, x, by, r - 20, 6, al(K.white, 0.55)); plane(c, x - 6, by, 1.32, K.ink, '#4A4A4A');
    burst(c, f, T.press, x, y, 900, [K.white, K.yellow, K.coralDD], 20, 20);
    const k = mix(1, 0, dn), ox = 210 * k + 900 * up ** 2, oy = 250 * k - 120 * 4 * k * (1 - k) + 1100 * up ** 2;
    if (up < 1) thumb(c, x + 26 + ox, by - 26 + oy, -0.42 + 0.1 * k);
  },
  place: (f) => { const s = turnOf(f), k = SLOT_H / 1920; return { x: s.x - 540 * k, y: s.y - 960 * k, s: k }; },
};
const whip = (t: number, p: number) => { const u = cl(t), a = u ** p; return a / (a + (1 - u) ** p); };

// ------------------------------------------------------------------ room
const PH = { x: 492, y: 830, s: 0.2 };
const cat = (c: Ctx, f: number, x: number, y: number) => {
  const b = Math.sin(f / 16) * 4; c.save(); c.translate(x, y);
  vol(c, () => { c.moveTo(-120, 0); c.bezierCurveTo(-140, -92 - b, -40, -118 - b, 30, -104 - b); c.bezierCurveTo(116, -92, 134, -30, 118, 0); c.closePath(); }, K.orange, [K.orangeD, -60, -90, 60, 10, 0.9]);
  vol(c, () => { c.moveTo(-150, -2); c.bezierCurveTo(-176, -70, -118, -92, -84, -76); c.lineTo(-62, -104); c.lineTo(-46, -62); c.bezierCurveTo(-34, -30, -52, 0, -84, 2); c.closePath(); c.moveTo(-140, -58); c.lineTo(-146, -98); c.lineTo(-108, -80); c.closePath(); }, K.orange, [K.orangeD, -120, -70, -60, 10, 0.8]);
  for (const s of [-122, -84]) { c.beginPath(); c.arc(s, -38, 9, 0.2, Math.PI - 0.2); c.strokeStyle = K.ink; c.lineWidth = 4; c.stroke(); }
  poly(c, [-108, -28, -98, -28, -103, -22], K.coral);
  c.beginPath(); c.moveTo(108, -10); c.bezierCurveTo(170, -10, 170 + b, -70, 134, -84); c.strokeStyle = K.orangeD; c.lineWidth = 20; c.lineCap = 'round'; c.stroke(); c.restore();
};
export const room: World = {
  place: () => PH,
  draw: (c, f, e) => {
    field(c, K.yellow);
    c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, K.yellowD, 300, 500, 1200, 1900, 0.5); c.restore();
    poly(c, [-200, 780, 520, 520, 1300, 1260, 1300, 1500, 420, 1500], al(K.yellowL, 0.55));
    // window onto the city
    box(c, 44, 540, 300, 470, 26, K.yellowD); box(c, 60, 556, 268, 438, 16, K.mint); disc(c, 250, 650, 46, K.cream);
    c.save(); c.beginPath(); rr(c, 60, 556, 268, 438, 16); c.clip(); for (let i = 0; i < 6; i++) box(c, 50 + i * 50, 800 + rnd(i, 5) * 90, 46, 300, 4, i % 2 ? K.mintD : K.mintDD); cloud(c, 150 + ((f * 0.5) % 220), 720, 0.6, K.white); c.restore();
    box(c, 186, 548, 14, 452, 4, K.cream); box(c, 52, 760, 284, 14, 4, K.cream); box(c, 26, 1000, 336, 26, 8, K.cream);
    const sw = Math.sin(f / 20) * 8;
    for (const [x0, d] of [[30, 1], [360, -1]]) vol(c, () => { c.moveTo(x0, 520); c.lineTo(x0 + d * 104, 520); c.bezierCurveTo(x0 + d * (90 + sw), 760, x0 + d * 40, 900, x0 + d * (72 + sw), 1040); c.lineTo(x0 - d * 6, 1040); c.closePath(); }, K.coral, [K.coralD, x0 + d * 20, 700, x0 + d * 100, 760, 0.7]);
    box(c, 0, 508, 390, 16, 8, K.ink);
    // shelf
    box(c, 740, 830, 320, 20, 6, K.orangeD); box(c, 740, 850, 320, 10, 4, al(K.ink, 0.18));
    [[752, 118, K.coral], [786, 146, K.lavD], [818, 104, K.mint], [850, 134, K.cream]].forEach(([x, h, k]) => { box(c, x as number, 830 - (h as number), 28, h as number, 6, k as string); box(c, (x as number) + 7, 850 - (h as number), 14, 6, 2, al(K.ink, 0.35)); });
    vol(c, () => rr(c, 930, 760, 76, 70, 14), K.white, [K.lav, 940, 770, 1010, 830, 0.7]);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36 + Math.sin(f / 26 + i) * 0.03; c.save(); c.translate(968, 764); c.rotate(a + Math.PI / 2); vol(c, () => c.ellipse(0, -64, 17, 62, 0, 0, TAU), i % 2 ? K.mint : K.mintD, [K.mintDD, 0, -90, 14, -10, 0.6]); c.restore(); }
    // framed picture
    box(c, 770, 560, 220, 150, 12, K.ink); box(c, 782, 572, 196, 126, 6, K.lavL); poly(c, [800, 690, 868, 604, 930, 690], K.lavD); poly(c, [880, 690, 922, 636, 966, 690], K.violet); disc(c, 940, 604, 15, K.coral);
    // floor, sofa, cat
    c.fillStyle = K.orangeD; c.fillRect(-3000, 1330, 8000, 3000); c.fillStyle = K.cream; c.fillRect(-3000, 1312, 8000, 20);
    c.save(); c.beginPath(); c.rect(-3000, 1332, 8000, 3000); c.clip(); shade(c, '#A6521F', 500, 1340, 560, 1900, 0.6); c.restore();
    vol(c, () => rr(c, 560, 990, 620, 260, 60), K.lav, [K.lavD, 700, 1010, 1000, 1280, 0.75]); vol(c, () => rr(c, 540, 1180, 660, 210, 46), K.lavL, [K.lav, 640, 1190, 900, 1400, 0.9]); vol(c, () => rr(c, 520, 1090, 116, 310, 50), K.lav, [K.lavD, 540, 1160, 640, 1380, 0.8]);
    cat(c, f, 920, 1186);
    // the light of the phone on the room
    glow(c, 600, 1020, 620, K.coralL, 0.75);
    // person from behind, hoodie and bun
    vol(c, () => { c.moveTo(-160, 2300); c.bezierCurveTo(-140, 1840, 0, 1690, 190, 1660); c.lineTo(440, 1660); c.bezierCurveTo(660, 1690, 760, 1800, 800, 2300); c.closePath(); }, K.mint, [K.mintDD, 420, 1660, 40, 2060, 0.75], [K.mintL, 520, 1760, 720, 1660, 0.6]);
    vol(c, () => rr(c, 236, 1560, 160, 170, 50), K.skin, [K.skinD, 330, 1600, 230, 1700, 0.9]);
    vol(c, () => { c.moveTo(120, 1610); c.bezierCurveTo(130, 1690, 500, 1690, 512, 1610); c.lineTo(560, 1730); c.bezierCurveTo(440, 1810, 180, 1810, 80, 1730); c.closePath(); }, K.mintL, [K.mintD, 420, 1640, 120, 1760, 0.8]);
    vol(c, () => { c.ellipse(316, 1440, 196, 206, 0, 0, TAU); }, '#3A2430', [K.ink, 380, 1360, 170, 1560, 0.9], ['#B4553F', 400, 1430, 520, 1390, 0.85]);
    vol(c, () => { c.ellipse(300, 1232, 96, 88, -0.1, 0, TAU); }, '#3A2430', [K.ink, 330, 1200, 220, 1290, 0.9], ['#B4553F', 340, 1230, 402, 1206, 0.8]);
    box(c, 226, 1296, 150, 24, 12, K.yellowL); vol(c, () => c.ellipse(512, 1470, 26, 44, 0.1, 0, TAU), K.skin, [K.skinD, 510, 1440, 520, 1510, 0.8]);
    // forearm and hand behind the phone
    vol(c, () => { c.moveTo(700, 2100); c.bezierCurveTo(800, 1800, 800, 1560, 716, 1330); c.lineTo(884, 1280); c.bezierCurveTo(1010, 1560, 1060, 1800, 1040, 2100); c.closePath(); }, K.mint, [K.mintDD, 800, 1500, 1040, 1620, 0.7]);
    vol(c, () => { c.moveTo(690, 1352); c.lineTo(892, 1284); c.lineTo(908, 1336); c.lineTo(706, 1404); c.closePath(); }, K.mintL, [K.mintD, 720, 1330, 900, 1360, 0.7]);
    vol(c, () => { c.moveTo(720, 1340); c.bezierCurveTo(640, 1270, 590, 1200, 580, 1120); c.lineTo(740, 1020); c.bezierCurveTo(800, 1080, 850, 1180, 868, 1290); c.closePath(); }, K.skin, [K.skinD, 690, 1120, 850, 1300, 0.9]);
    // phone
    c.save(); c.translate(PH.x, PH.y); box(c, 0, 0, 0, 0, 0, K.ink); vol(c, () => rr(c, -14, -16, 244, 416, 42), K.ink, ['#5A5A5A', 200, 60, 240, 20, 0.7]); c.save(); c.beginPath(); rr(c, 0, 0, 216, 384, 30); c.fillStyle = K.coral; c.fill(); c.clip(); c.translate(-PH.x, -PH.y); e.child(); c.restore();
    c.save(); c.globalAlpha = 1 - e.open; c.beginPath(); rr(c, 0, 0, 216, 384, 30); c.clip(); poly(c, [130, -10, 230, -10, 230, 170, 40, 400, -10, 400, -10, 330], al(K.white, 0.16)); box(c, 78, 12, 60, 16, 8, K.ink); c.restore(); c.restore();
    // fingers over its edge
    [[720, 1010], [728, 1066], [726, 1122], [716, 1174]].forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate(-0.12 + i * 0.05); vol(c, () => rr(c, -36, -25, 110, 50, 25), K.skin, [K.skinD, 0, -10, 40, 30, 0.8]); c.restore(); });
    c.save(); c.translate(486, 1150); c.rotate(0.35); vol(c, () => rr(c, -34, -30, 62, 170, 30), K.skin, [K.skinD, 0, 20, -40, 90, 0.7]); box(c, -4, -20, 26, 40, 12, K.skinL); c.restore();
  },
};

// ------------------------------------------------------------------ building
const WIN = { x: 465, y: 1106, s: 0.1389 };
const pane = (c: Ctx, f: number, x: number, y: number, i: number) => {
  const k = [K.yellowL, K.lavD, K.coralL, K.teal, K.yellow, K.violet, K.orange, K.lav][i % 8];
  box(c, x, y, 150, 267, 10, k); c.save(); c.beginPath(); rr(c, x, y, 150, 267, 10); c.clip();
  const t = i % 5;
  if (t === 0) { vol(c, () => c.arc(x + 74, y + 150, 34, 0, TAU), K.violetD); vol(c, () => rr(c, x + 22, y + 186, 104, 120, 44), K.violetD); }
  else if (t === 1) { c.globalAlpha = 0.45 + 0.35 * Math.sin(f / 3 + i) * Math.sin(f / 7); glow(c, x + 75, y + 170, 150, K.aqua, 1); c.globalAlpha = 1; box(c, x + 30, y + 176, 90, 56, 6, K.ink); }
  else if (t === 2) { for (let j = 0; j < 5; j++) { c.save(); c.translate(x + 75, y + 226); c.rotate((j - 2) * 0.42); vol(c, () => c.ellipse(0, -52, 13, 50, 0, 0, TAU), K.mintD); c.restore(); } box(c, x + 44, y + 218, 62, 60, 8, K.coral); }
  else if (t === 3) { poly(c, [x, y, x + 56, y, x + 30, y + 267, x, y + 267], al(K.white, 0.5)); poly(c, [x + 150, y, x + 94, y, x + 120, y + 267, x + 150, y + 267], al(K.white, 0.5)); }
  else { c.beginPath(); c.moveTo(x + 75, y); c.lineTo(x + 75, y + 62); c.strokeStyle = K.ink; c.lineWidth = 5; c.stroke(); glow(c, x + 75, y + 90, 90, K.white, 0.7); poly(c, [x + 40, y + 98, x + 58, y + 60, x + 92, y + 60, x + 110, y + 98], K.ink); }
  c.restore();
};
const birds = (c: Ctx, f: number, x: number, y: number, n: number, s: number, k: string) => {
  for (let i = 0; i < n; i++) { const a = f / 34 + i * 0.55, bx = x + Math.cos(a) * 190 * s + rnd(i, 1) * 60 * s, by = y + Math.sin(a) * 60 * s + rnd(i, 2) * 70 * s, w = Math.sin(f * 0.75 + i * 2) * 14; c.beginPath(); c.moveTo(bx - 24 * s, by - w * s); c.quadraticCurveTo(bx - 8 * s, by - 4 * s, bx, by + 4 * s); c.quadraticCurveTo(bx + 8 * s, by - 4 * s, bx + 24 * s, by - w * s); c.strokeStyle = k; c.lineWidth = 7 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
};
/** The block of flats alone, without its sky: the city uses it too. */
export const block = (c: Ctx, f: number, child?: () => void) => {
  const top = 690;
  poly(c, [958, top + 30, 1030, top + 74, 1030, 5000, 958, 5000], '#D9925A');
  vol(c, () => c.rect(122, top, 838, 4300), K.cream, [K.orange, 500, 800, 1080, 1500, 0.62]);
  box(c, 98, top - 34, 886, 50, 8, K.white); box(c, 98, top + 12, 886, 10, 3, al(K.orangeD, 0.6));
  // roof
  vol(c, () => rr(c, 190, top - 190, 150, 130, 20), K.lav, [K.lavD, 220, top - 170, 340, top - 80, 0.8]); for (const x of [204, 316]) box(c, x, top - 62, 10, 30, 2, K.ink);
  for (const [x, y, s, k] of [[470, top - 92, 1, K.white], [836, top - 100, 1.2, K.coral]] as const) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [0, 10, 0, 60], 9, K.ink); c.rotate(-0.7); vol(c, () => { c.ellipse(0, 0, 58, 22, 0, 0, TAU); }, k as string, [al(K.ink, 1).startsWith('r') ? K.lavD : K.lavD, 0, -14, 20, 24, 0.7]); line(c, [0, 0, 0, -44], 6, K.ink); disc(c, 0, -46, 8, K.yellow); c.restore(); }
  line(c, [640, top - 36, 640, top - 160], 7, K.ink); for (let i = 0; i < 3; i++) line(c, [640 - 46 + i * 9, top - 150 + i * 28, 640 + 46 - i * 9, top - 150 + i * 28], 6, K.ink);
  // floors
  for (let r = 0; r < 9; r++) for (let q = 0; q < 3; q++) {
    const x = 205 + q * 260, y = 780 + r * 326, me = r === 1 && q === 1, i = r * 3 + q + 1;
    if (px() < 1.2 && y * px() > 4000) continue;
    box(c, x - 14, y - 14, 178, 295, 14, K.white); if (me) { box(c, x, y, 150, 267, 10, K.yellow); c.save(); c.beginPath(); rr(c, x, y, 150, 267, 10); c.clip(); child?.(); c.restore(); } else pane(c, f, x, y, i);
    for (const d of [-1, 1]) { const sx = d < 0 ? x - 62 : x + 162; vol(c, () => rr(c, sx, y - 8, 50, 284, 6), [K.mint, K.lavD, K.coral][(r + q) % 3]); for (let j = 0; j < 11; j++) box(c, sx + 7, y + 8 + j * 24, 36, 8, 3, al(K.ink, 0.2)); }
    if ((r + q) % 2 === 0) { // balcony
      box(c, x - 74, y + 262, 298, 22, 6, K.white); box(c, x - 74, y + 284, 298, 10, 3, al(K.orangeD, 0.5)); for (let j = 0; j < 13; j++) box(c, x - 68 + j * 23.6, y + 186, 7, 78, 3, K.ink); box(c, x - 74, y + 180, 298, 11, 5, K.ink);
      if (r % 2 === q % 2) for (let j = 0; j < 4; j++) { const s = Math.sin(f / 9 + j + r) * 5; const lx = x - 58 + j * 72; vol(c, () => { c.moveTo(lx, y + 288); c.lineTo(lx + 54, y + 288); c.lineTo(lx + 54 + s, y + 288 + 62); c.lineTo(lx + s, y + 288 + 62); c.closePath(); }, [K.coral, K.white, K.lav, K.yellow][(j + r) % 4]); }
    } else { vol(c, () => rr(c, x + 20, y + 288, 110, 56, 8), K.white, [K.lav, x + 30, y + 290, x + 130, y + 350, 0.7]); c.save(); c.translate(x + 60, y + 316); ring(c, 0, 0, 19, 4, K.ink); c.rotate(f / 4); for (let j = 0; j < 4; j++) { c.rotate(TAU / 4); box(c, -3, -17, 6, 17, 3, K.ink); } c.restore(); }
  }
};
export const building: World = {
  place: () => WIN,
  draw: (c, f, e) => {
    const sky = seg(e.inner, -0.62, -0.2); if (sky <= 0) { block(c, f, e.child); return; }
    c.save(); c.globalAlpha = sky;
    field(c, K.mint); c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 9000); c.clip(); shade(c, K.mintD, 500, 700, 620, 2000, 0.7); c.restore();
    disc(c, 830, 610, 330, al(K.mintL, 0.4)); disc(c, 830, 610, 210, al(K.mintL, 0.55)); disc(c, 830, 610, 110, K.cream);
    cloud(c, 30 + f * 0.5, 900, 1.05, K.white, K.mintL); cloud(c, 1010 - f * 0.25, 800, 0.8, K.aqua, K.mintL);
    for (let i = 0; i < 9; i++) { const x = -160 + i * 160, h = rnd(i, 7) * 260; vol(c, () => c.rect(x, 1010 - h, 150, 4000), i % 2 ? K.mintD : '#37A078', [K.mintDD, x, 1000, x + 60, 1900, 0.7]); for (let j = 0; j < 9; j++) if (rnd(i, j) > 0.45) box(c, x + 24 + (j % 3) * 38, 1050 - h + Math.floor(j / 3) * 74, 22, 34, 3, K.yellowL); }
    c.restore(); block(c, f, e.child); c.globalAlpha = sky;
    // foreground: a palm and wires cross close to the lens
    c.globalAlpha = sky * (1 - seg(e.open, 0, 0.35));
    line(c, [-300, 1180, 150, 1236, 1380, 1050], 7, al(K.ink, 0.75)); line(c, [-300, 1214, 200, 1270, 1380, 1092], 7, al(K.ink, 0.75));
    for (const x of [60, 96, 870]) disc(c, x, x < 200 ? 1206 + x * 0.12 : 1108, 15, K.ink);
    c.globalAlpha = 1;
  },
};

// ------------------------------------------------------------------ city
const BLK = { x: 474, y: 1150, s: 0.122 };
const palm = (c: Ctx, f: number, x: number, y: number, s: number, k: string, k2: string) => {
  const sw = Math.sin(f / 24 + x) * 0.04; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(sw);
  c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(-34, -260, 6, -470); c.lineTo(28, -470); c.quadraticCurveTo(0, -250, 24, 0); c.closePath(); c.fillStyle = k2; c.fill();
  for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.7 * 0.55 * 1.7; c.save(); c.translate(16, -470); c.rotate(a + sw * 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(120, -66, 236, 34); c.quadraticCurveTo(112, -8, 0, 20); c.closePath(); c.fillStyle = i % 2 ? k : k2; c.fill(); c.restore(); } c.restore();
};
const mosque = (c: Ctx, x: number, y: number, s: number, k: string, d: string) => {
  c.save(); c.translate(x, y); c.scale(s, s);
  vol(c, () => { c.rect(-110, -120, 220, 700); }, k, [d, -40, -100, 120, 60, 0.8]); vol(c, () => { c.moveTo(-86, -120); c.bezierCurveTo(-104, -210, -30, -236, 0, -280); c.bezierCurveTo(30, -236, 104, -210, 86, -120); c.closePath(); }, k, [d, -30, -230, 80, -120, 0.9]); line(c, [0, -280, 0, -312], 6, d); c.beginPath(); c.arc(0, -328, 14, 0.9, 5.4); c.strokeStyle = d; c.lineWidth = 6; c.stroke();
  for (const m of [-150, 150]) { vol(c, () => c.rect(m - 20, -330, 40, 900), k, [d, m - 10, -300, m + 26, -280, 0.8]); box(c, m - 30, -250, 60, 15, 4, d); box(c, m - 28, -336, 56, 15, 4, d); poly(c, [m - 20, -336, m, -420, m + 20, -336], k); }
  c.restore();
};
export const city: World = {
  place: () => BLK,
  draw: (c, f, e) => {
    field(c, lin(c, 0, 300, 0, 1300, [0, K.orange], [1, '#FFCB8E'])); disc(c, 760, 860, 470 + 6 * Math.sin(f / 15), al(K.yellowL, 0.4)); disc(c, 760, 860, 330, al(K.yellowL, 0.6)); vol(c, () => c.arc(760, 860, 205, 0, TAU), K.cream, [K.yellow, 700, 800, 820, 1070, 0.7]);
    for (let i = 0; i < 4; i++) { const x = ((i * 470 + 290 + f * (0.5 + i * 0.12)) % 1700) - 260; cloud(c, x, 640 + i * 96, 0.8 + 0.2 * (i % 2), '#FFE3C0', K.orange); }
    [[-60, 1240, 330, '#E98F55'], [250, 1240, 250, '#EF9D63'], [900, 1240, 380, '#E58449']].forEach(([x, y, w, k]) => { const X = x as number, Y = y as number, w2 = w as number; vol(c, () => { c.moveTo(X - w2, Y); c.lineTo(X, Y - w2 * 1.05); c.lineTo(X + w2, Y); c.closePath(); }, k as string); c.save(); c.beginPath(); c.moveTo(X, Y - w2 * 1.05); c.lineTo(X + w2, Y); c.lineTo(X + w2 * 0.12, Y); c.closePath(); c.fillStyle = al(K.coralD, 0.42); c.fill(); c.clip(); shade(c, K.coralD, X, Y - w2, X + w2 * 0.6, Y, 0.5); c.restore(); });
    // tower with its lattice
    vol(c, () => { c.moveTo(196, 1300); c.quadraticCurveTo(222, 1000, 218, 760); c.lineTo(272, 760); c.quadraticCurveTo(268, 1000, 294, 1300); c.closePath(); }, '#D9633C', [K.coralDD, 230, 900, 300, 940, 0.7]); for (let i = 0; i < 13; i++) { const y = 780 + i * 40, w = 24 + i * 1.6; line(c, [245 - w, y, 245 + w, y + 40], 5, '#F7B27C'); line(c, [245 + w, y, 245 - w, y + 40], 5, '#F7B27C'); }
    vol(c, () => { c.moveTo(190, 714); c.lineTo(300, 714); c.lineTo(276, 768); c.lineTo(214, 768); c.closePath(); }, '#D9633C'); line(c, [245, 714, 245, 610], 9, '#D9633C'); disc(c, 245, 604, 9, f % 30 < 15 ? K.white : K.coral);
    for (let i = 0; i < 16; i++) { const x = -260 + i * 104, h = 60 + rnd(i, 3) * 150; vol(c, () => c.rect(x, 1290 - h, 100, 900), i % 2 ? '#D86E43' : '#CC5D38', [K.coralDD, x, 1240, x + 40, 1420, 0.7]); for (let j = 0; j < 12; j++) if (rnd(i, j + 20) > 0.5) box(c, x + 16 + (j % 4) * 18, 1306 - h + Math.floor(j / 4) * 32, 10, 16, 2, K.yellowL); }
    mosque(c, 830, 1330, 0.85, '#C9512F', K.coralDD);
    // the block we came from, among its neighbours
    glow(c, 545, 1300, 190, K.cream, 0.9); c.save(); c.beginPath(); c.rect(-200, 0, 1600, 1492); c.clip(); e.child(); c.restore();
    for (let i = 0; i < 12; i++) { const x = -240 + i * 134 + (i > 5 ? 26 : 0), h = 46 + rnd(i, 12) * 96; if (i === 5 || i === 6) continue; vol(c, () => c.rect(x, 1430 - h, 126, 400), ['#8E3B4E', '#7B3353', '#9E4449'][i % 3], ['#4E2147', x, 1400, x + 50, 1520, 0.7]); for (let j = 0; j < 9; j++) if (rnd(i, j + 40) > 0.4) box(c, x + 20 + (j % 3) * 34, 1450 - h + Math.floor(j / 3) * 40, 18, 22, 3, K.yellow); }
    // the river
    c.fillStyle = '#5D2E5E'; c.fillRect(-3000, 1490, 8000, 26); c.fillStyle = lin(c, 0, 1510, 0, 1980, [0, '#F0875A'], [1, '#B94A57']); c.fillRect(-3000, 1512, 8000, 4000);
    for (let i = 0; i < 26; i++) { const y = 1540 + rnd(i, 60) * 400, w = 40 + rnd(i, 61) * 180, x = ((rnd(i, 62) * 1500 + f * (0.8 + rnd(i, 63))) % 1500) - 200; box(c, x, y, w, 9, 5, al(i % 2 ? K.yellowL : K.cream, 0.6)); }
    const bx = 300 + f * 1.1 - 90, by = 1700 + Math.sin(f / 12) * 5; c.save(); c.translate(bx, by); c.rotate(Math.sin(f / 17) * 0.03); vol(c, () => { c.moveTo(10, -330); c.quadraticCurveTo(170, -170, 150, -30); c.lineTo(-40, -30); c.closePath(); }, K.white, [K.lav, 40, -200, 160, -20, 0.6]); line(c, [-46, -26, 14, -340], 9, '#4E2147'); vol(c, () => { c.moveTo(-150, -20); c.lineTo(180, -20); c.quadraticCurveTo(140, 44, 60, 44); c.lineTo(-70, 44); c.quadraticCurveTo(-130, 40, -150, -20); c.closePath(); }, '#4E2147'); box(c, -110, -8, 240, 11, 5, K.yellow); c.restore();
    palm(c, f, 950, 2010, 1.35, '#3C1D45', '#4E2147'); palm(c, f, 40, 2050, 1.1, '#3C1D45', '#4E2147');
    birds(c, f, 470, 720, 5, 0.8, '#8E3B4E');
  },
};
