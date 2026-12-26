// 30 fps. The film is silent; these are reading times.
import { cl, mix, seg, whip } from './gl';
export const T = { press: 24, lift: 28, globe: 126, launch: 146, fibre: 214, hall: 306, board: 392, die: 470, one: 500, many: 566, gather: 640, word: 668, back: 716, home: 782, w2: 806, w3: 826, w4: 846, off: 900, line1: 912, line2: 950, mark: 1016, end: 1120 };
export type Key = [number, number, number?];
export const track = (f: number, k: Key[]) => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const t = seg(f, k[i - 1][0], k[i][0]); return mix(k[i - 1][1], k[i][1], k[i][2] ? whip(t, k[i][2]) : t); } return k[k.length - 1][1]; };
export { cl };
