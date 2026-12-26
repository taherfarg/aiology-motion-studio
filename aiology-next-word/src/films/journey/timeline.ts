// Frames at 30 fps. Provisional: the film is silent, these are reading times.
import { cl, mix, seg, whip } from './engine';
export const T = {
  press: 14, out: 17, earth: 108, launch: 128, sea: 206, tunnel: 322, dc: 394, hall: 484, board: 554, core: 654, cell: 690,
  many: 744, implode: 818, word: 846, rewind: 886, home: 956, loop: [992, 1024, 1052], full: 1080, bowl: 1078, close: 1154, mark: 1168, end: 1260,
};
export type Key = [frame: number, value: number, power?: number];
/** Hangs that creep, joined by whips: every key pair is one move, the creep between them never stops. */
export const track = (f: number, keys: Key[]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [a, v] = keys[i - 1], [b, w, p] = keys[i], t = seg(f, a, b); return mix(v, w, p ? whip(t, p) : t); }
  return keys[keys.length - 1][1];
};
/** Rewind clock: slow start, one long rush, soft landing. */
export const rush = (t: number) => { const u = cl(t); return whip(u, 1.55); };
