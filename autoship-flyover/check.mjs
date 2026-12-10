// Self-check of the camera curve: glide never dips, zoom never turns in before the dive, pins land where specified.
import { readFileSync } from 'node:fs';
import { makeCamera, project, H, END_TOP, END_W } from './camera.js';
const cap = JSON.parse(readFileSync('capture/layers.json', 'utf8'));
const cam = makeCamera(cap);
console.log(`cruise ${cam.cruise.toFixed(0)} page px/s, Dov ${cam.Dov.toFixed(0)}, Dfin ${cam.Dfin.toFixed(0)}`);
let prev = cam.at(0), minStep = Infinity;
for (let t = 1 / 240; t <= 9.25; t += 1 / 240) {
  const c = cam.at(t);
  if (t <= 8.3) { minStep = Math.min(minStep, c.y - prev.y); if (t > 0.05) console.assert(c.y > prev.y, `glide dips at ${t.toFixed(3)}`); }
  console.assert(c.D >= prev.D - 1e-6, `zoom turns in at ${t.toFixed(3)}`);
  prev = c;
}
const bottom = t => project(cam.at(t), cap.W / 2, cap.H, 0).sy;
console.log('page bottom sy @8.65', bottom(8.65).toFixed(1), '@9.0', bottom(9.0).toFixed(1), '@9.25', bottom(9.25).toFixed(1), '(want', H - 42, ')');
const top = t => project(cam.at(t), cap.W / 2, cap.hero.y, 0).sy;
const heroW = t => { const c = cam.at(t); return project(c, cap.hero.x + cap.hero.w, cap.hero.y, 0).sx - project(c, cap.hero.x, cap.hero.y, 0).sx; };
console.log('hero top sy @9.97', top(9.97).toFixed(1), 'hero width', heroW(9.97).toFixed(1), `(want ${END_TOP}, ${END_W})`);
const fy = cap.footerTitle.y + cap.footerTitle.h / 2;
console.log('footer title sy @8.0', project(cam.at(8), cap.W / 2, fy, 0).sy.toFixed(1), 'second title sy @1.6', project(cam.at(1.6), cap.W / 2, cap.secondTitle.y + 28, 0).sy.toFixed(1));
for (const t of [0, 1, 2, 4, 7, 8, 8.3, 8.5, 8.65, 9, 9.25, 9.47, 9.7, 9.97, 12, 14.5]) { const c = cam.at(t); console.log(t.toFixed(2).padStart(5), 'y', c.y.toFixed(0).padStart(6), 'D', c.D.toFixed(0).padStart(6), 'tilt', (c.theta * 180 / Math.PI).toFixed(1)); }
console.log('min glide step per 1/240s:', minStep.toFixed(3));
