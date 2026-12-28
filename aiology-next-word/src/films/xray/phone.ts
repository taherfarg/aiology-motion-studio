// A telephone, taken apart by eye: 7.2 x 15 x 0.8, screen towards +z.
import * as THREE from 'three';
import { ball, box, cyl, disc, ext, frame, lathe, rr, slab, spiral, wire, curve } from './geo';
import { at, Kit, v3 } from './ray';
import { m } from './stuff';
export const phone = () => {
  const k = new Kit(), A = at; k.add(frame(7.2, 15, 0.72, 1.05, 0.2), m.alu).add(slab(6.95, 14.75, 0.07, 0.95), m.glass, A(0, 0, 0.36)).add(slab(6.95, 14.75, 0.06, 0.95), m.glass, A(0, 0, -0.37)).add(slab(6.7, 14.4, 0.03, 0.8), m.foil, A(0, 0, 0.26));
  k.add(slab(3.5, 8.6, 0.42, 0.25), m.cell, A(1.2, -0.95, 0)); for (let i = 0; i < 5; i++) k.add(frame(3.3 - i * 0.12, 8.3 - i * 0.12, 0.3, 0.16, 0.03), m.copper, A(1.2, -0.95, 0)); k.add(box(3.3, 0.35, 0.44), m.pcb, A(1.2, 3.2, 0)); // cell
  const b = new THREE.Shape(); b.moveTo(-3.2, 6.6); b.lineTo(-0.2, 6.6); b.lineTo(-0.2, 3.7); b.lineTo(-0.9, 3.7); b.lineTo(-0.9, -4.6); b.lineTo(-3.2, -4.6); b.closePath(); k.add(ext(b, 0.09), m.pcb, A(0, 0, -0.05)).add(ext(b, 0.09), m.pcb, A(0, 0, 0.12)); // board
  const chips: [number, number, number, number][] = [[-2.05, 1.7, 1.35, 1.35], [-2.05, -0.1, 1.2, 1.0], [-2.3, -1.6, 0.9, 1.1], [-1.35, -1.5, 0.5, 0.7], [-2.05, -3.3, 1.5, 0.9], [-2.6, 3.2, 0.7, 0.7], [-1.6, 3.2, 0.7, 0.5]]; chips.forEach(([x, y, w, h], i) => { k.add(slab(w, h, 0.12, 0.04, 2), m.chip, A(x, y, 0.2)).add(frame(w + 0.22, h + 0.22, 0.2, 0.05, 0.05), m.steel, A(x, y, 0.18)); if (i < 2) for (let u = 0; u < 9; u++) for (let v = 0; v < 9; v++) k.add(box(0.055, 0.055, 0.05), m.lead, A(x - w * 0.42 + (u * w * 0.84) / 8, y - h * 0.42 + (v * h * 0.84) / 8, 0.1)); });
  for (let i = 0; i < 90; i++) { const r = (n: number) => { const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); }; k.add(box(r(3) > 0.5 ? 0.11 : 0.06, r(3) > 0.5 ? 0.06 : 0.11, 0.07), m.steel, A(-3.05 + r(1) * 2.0, -4.4 + r(2) * 10.6, r(4) > 0.5 ? 0.2 : -0.12)); }
  // cameras: barrels, lens elements, the coil that focuses
  [[-2.1, 6.0], [-2.1, 4.2], [-0.4, 5.1]].forEach(([x, y]) => { const q = (z: number) => A(x, y, z, 90); k.add(lathe([[0.62, -0.42], [0.74, -0.42], [0.74, 0.32], [0.62, 0.32]], 36, true), m.steel, q(-0.25)); for (let i = 0; i < 4; i++) k.add(ball(0.46 - i * 0.05, 1, 0.16, 1, 24), m.glass, q(-0.5 + i * 0.15)); k.add(frame(1.36, 1.36, 0.16, 0.1, 0.08), m.copper, A(x, y, -0.1)).add(disc(0.1, 0.5, 12), m.steel, A(x + 0.62, y + 0.62, -0.2)); });
  k.add(slab(3.4, 3.9, 0.12, 0.8), m.glass, A(-1.5, 5.1, -0.5)).add(disc(0.3, 0.2, 20), m.plastic, A(-0.4, 6.4, -0.4));
  // the charging coil and its ring of magnets
  k.add(wire(spiral(1.05, 2.15, 11, 44), 0.034, 5), m.copper, A(0, -0.6, -0.27)); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + 0.12; k.add(box(0.5, 0.26, 0.07), m.thinsteel, A(2.6 * Math.cos(a), -0.6 + 2.6 * Math.sin(a), -0.27, 0, 0, (a * 180) / Math.PI + 90)); }
  // bottom: motor, speaker, socket, screws
  k.add(slab(2.7, 0.75, 0.36, 0.1), m.steel, A(-1.6, -6.2, 0)).add(slab(2.2, 0.4, 0.3, 0.05), m.copper, A(-1.6, -6.2, 0.02)).add(frame(2.3, 1.3, 0.5, 0.2, 0.06), m.plastic, A(1.9, -6.0, 0)).add(disc(0.42, 0.3, 24), m.steel, A(1.7, -6.0, 0)).add(frame(0.95, 0.36, 0.8, 0.17, 0.05), m.steel, A(0, -7.0, 0, 90)).add(box(0.62, 0.7, 0.07), m.pcb, A(0, -6.95, 0));
  [[-3.1, 6.95], [3.1, 6.95], [-3.1, -6.9], [3.1, -6.9], [3.2, 2.9], [-3.2, -4.9], [0.1, 6.95]].forEach(([x, y]) => k.add(disc(0.11, 0.42, 10), m.steel, A(x, y, 0)).add(disc(0.2, 0.06, 12), m.steel, A(x, y, 0.2)));
  k.add(wire(curve([[-0.6, 2.2, 0.2], [0.4, 3.6, 0.23], [1.8, 4.3, 0.22], [2.9, 5.6, 0.2]], 24), 0.05, 5), m.copper).add(wire(curve([[-1.0, -4.5, 0.2], [-0.6, -5.3, 0.24], [0, -5.9, 0.2], [0, -6.6, 0.1]], 24), 0.06, 5), m.copper).add(slab(1.9, 0.5, 0.2, 0.22), m.glass, A(0, 6.3, 0.2)).add(ball(0.18, 1, 1, 0.7, 16), m.chip, A(0.55, 6.3, 0.22));
  k.add(cyl(0.09, 1.1, 10), m.alu, A(3.66, 2.6, 0)).add(cyl(0.09, 0.8, 10), m.alu, A(-3.66, 3.0, 0)).add(cyl(0.09, 0.8, 10), m.alu, A(-3.66, 1.8, 0)); void rr; void v3; return k;
};
