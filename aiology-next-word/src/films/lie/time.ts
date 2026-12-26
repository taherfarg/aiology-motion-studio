// 30 fps, silent: these are reading times.
import { mix, seg, whip } from './engine';
export const T = { c3: 22, c2: 44, c1: 66, rev: 90, lie: 124, conf: 180, same: 238, why: 292, how: 334, stop: 372, fill: 394, lock: 446, wall: 482, true: 540, dive: 578, turn: 622, flip: 662, ask: 716, q: 742, link: 776, click: 800, nf: 804, open: 846, trust: 904, sag: 946, mark: 1000, end: 1086 };
export type Key = [number, number, number?];
/** value at f through keys [frame, value, whip power into it] */
export const track = (f: number, k: Key[]) => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const t = seg(f, k[i - 1][0], k[i][0]); return mix(k[i - 1][1], k[i][1], k[i][2] ? whip(t, k[i][2]) : t); } return k[k.length - 1][1]; };
export const ltrack = (f: number, k: Key[]) => Math.exp(track(f, k.map(([a, b, c]) => [a, Math.log(b), c] as Key)));
