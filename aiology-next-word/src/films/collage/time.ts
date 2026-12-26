// 30 fps on a 120 BPM grid: one beat is 15 frames, so any 120 BPM track drops straight on. The film itself is silent.
export const B = 15;
const len = [5, 5, 5, 4, 6, 6, 6, 6, 10, 8, 5, 6]; let t = 0;
/** first frame of every poster */
export const AT = len.map((n) => { const a = t; t += n * B; return a; });
export const T = { end: 1080 };
if (t !== T.end) throw new Error('the grid ends at ' + t);
export const at = (f: number) => { let i = AT.length - 1; while (i && f < AT[i]) i--; return i; };
