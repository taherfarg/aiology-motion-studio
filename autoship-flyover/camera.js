// One camera for the whole film, driven by one speed curve. Shared by film.html and check.mjs.
// Coordinates: page px, x right, y down the page, z up off the page.
// Portrait 9:16. F keeps the page's width framing of the old 1440-wide cut; the taller frame shows more of the page.
export const W = 1080, H = 1920, F = 1410, DEG = Math.PI / 180, T_END = 14.5;
export const TILT = 40;                    // glide tilt in degrees (lower than 56 so the tall frame stops short of the horizon)
export const END_W = 1000, END_TOP = 690;  // hero on the end card: width and top edge, screen px
export const clamp01 = x => Math.min(1, Math.max(0, x));
export const sstep = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
const easeInOutQuad = p => p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);

// glide speed as a share of cruise
export const share = t =>
  t < 0.6 ? 0.5 * sstep(0, 0.6, t) :
  t < 1.25 ? 0.5 :
  t < 1.6 ? 0.5 + 0.5 * sstep(1.25, 1.6, t) :
  t < 7.3 ? 1 :
  1 - 0.88 * sstep(7.3, 8.3, t);

// rise zoom speed (log scale): trapezoid
const riseV = t =>
  t < 7.75 || t > 9.25 ? 0 :
  t < 8.35 ? sstep(7.75, 8.35, t) :
  t < 8.95 ? 1 : 1 - sstep(8.95, 9.25, t);

export function project(c, x, y, z) {
  const s = Math.sin(c.theta), co = Math.cos(c.theta);
  const dx = x - c.x, dy = y - (c.y + c.D * s), dz = z - c.D * co;
  const depth = -s * dy - co * dz, up = -co * dy + s * dz;
  return { sx: W / 2 + F * dx / depth, sy: H / 2 - F * up / depth, depth };
}

// screen point + height -> page point (ray hits the plane at height z)
export function unproject(c, sx, sy, z) {
  const s = Math.sin(c.theta), co = Math.cos(c.theta);
  const ox = sx - W / 2, oy = H / 2 - sy;
  const dir = [ox, -s * F - co * oy, -co * F + s * oy];
  const C = [c.x, c.y + c.D * s, c.D * co];
  const k = (z - C[2]) / dir[2];
  return { x: C[0] + k * dir[0], y: C[1] + k * dir[1] };
}

export function makeCamera(cap) {
  const PH = cap.H, hero = cap.hero, X0 = cap.W / 2;
  const yFooter = cap.footerTitle.y + cap.footerTitle.h / 2;
  const DT = 1 / 2400, N = Math.ceil(T_END / DT) + 2;
  const G = new Float64Array(N), S = new Float64Array(N);
  for (let i = 1; i < N; i++) {
    const a = (i - 1) * DT, b = i * DT;
    G[i] = G[i - 1] + 0.5 * (share(a) + share(b)) * DT;
    S[i] = S[i - 1] + 0.5 * (riseV(a) + riseV(b)) * DT;
  }
  let Y0 = 0;
  const look = (arr, t) => { const f = clamp01(t / T_END) * T_END / DT, i = Math.min(N - 2, Math.floor(f)); return lerp(arr[i], arr[i + 1], f - i); };
  const Stot = S[N - 1];
  let cruiseK = 0;                                         // set below: footer title in the middle at 8.0
  const glideY = t => Y0 + cruiseK * look(G, t);
  const Dflight = t => { const u = clamp01(t / 7.75); return 1880 + 300 * (1 - (1 - u) * (1 - u)); };
  const Dov = F * PH / (H - 84);                         // whole page, 42px top and bottom
  const D1 = Dov / 1.035;                                 // after the overhead creep
  const scaleEnd = END_W / hero.w, Dfin = F / scaleEnd;
  const theta = t => TILT * DEG * (1 - sstep(8.15, 8.95, t));
  const rect = (x, y, w, h) => [x, y, x + w, y + h];
  const full = rect(0, 0, cap.W, PH), heroR = rect(hero.x, hero.y, hero.w, hero.h);

  // Ly that puts page point (X0, py, 0) at screen y = sy
  function pinY(D, th, py, sy) {
    let lo = -40000, hi = 60000;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2, p = project({ x: X0, y: mid, D, theta: th }, X0, py, 0);
      if (p.depth <= 0 || p.sy > sy) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  Y0 = pinY(Dflight(0), TILT * DEG, 0, 330);          // page top edge in the upper part of the first frame, hero large below it
  cruiseK = (yFooter - Y0) / look(G, 8.0);

  function at(t) {
    let y, D, th = 0, mask = full, maskR = 24, outside = 1, dive = 0;
    if (t <= 9.25) {
      th = theta(t);
      D = Math.exp(Math.log(Dflight(t)) + Math.log(Dov / 1700) * look(S, t) / Stot);
      const yg = glideY(t), w = sstep(8.3, 8.65, t);
      y = w > 0 ? lerp(yg, pinY(D, th, PH, H - 42), w) : yg;
    } else if (t <= 9.47) {
      D = lerp(Dov, D1, (t - 9.25) / 0.22); y = PH / 2;
    } else if (t <= 9.97) {
      const p = (t - 9.47) / 0.5, e = easeInOutQuad(p);
      D = Math.exp(lerp(Math.log(D1), Math.log(Dfin), e));
      mask = full.map((v, i) => lerp(v, heroR[i], e)); maskR = lerp(24, 38 / scaleEnd, e);
      outside = 1 - sstep(0, 0.7, p); dive = p;
      const y0 = H / 2 - (PH / 2) * F / D1;
      const ypin = lerp(y0, END_TOP, sstep(0.45, 1, p));
      y = mask[1] - (ypin - H / 2) * D / F;
    } else {
      const u = (t - 9.97) / (T_END - 9.97);
      D = Dfin / (1 + 0.02 * Math.pow(u, 1.5));
      mask = heroR; maskR = 38 / scaleEnd; outside = 0; dive = 1;
      const cy = hero.y + hero.h / 2, syc = END_TOP + hero.h * scaleEnd / 2;
      y = cy - (syc - H / 2) * D / F;
    }
    return { t, x: X0, y, D, theta: th, focus: D, mask, maskR, outside, dive };
  }

  // time the glide's look-at point reaches page y
  const timeAtY = py => { let lo = 0, hi = 8.3; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (glideY(m) < py) lo = m; else hi = m; } return lo; };
  return { at, timeAtY, cruise: cruiseK, Dov, Dfin, scaleEnd, glideY };
}
