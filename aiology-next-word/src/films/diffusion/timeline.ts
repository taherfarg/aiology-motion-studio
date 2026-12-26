// How AI draws from noise. Every pose reads its frames from here (30 fps).
export const T = {
  hint: 22,
  reveal: 80,
  storm: 182,
  flower: 214,
  add: 316,
  peel: 412,
  unpeel: 502,
  out: 512,
  dive: 606,
  prompt: 694,
  gen: 764,
  done: 886,
  swap: 962,
  gen2: 992,
  done2: 1052,
  spin: 1090,
  handStorm: 1176,
  hand: 1206,
  count: 1246,
  toMark: 1356,
  lockup: 1366,
  end: 1506,
};
export type Img = 'cat' | 'blink' | 'shades' | 'astro' | 'astroBlink' | 'flower' | 'hand' | 'house' | 'fish' | 'cup' | 'tree';
/** Passes of the model over the picture: [start, length, noise left after it]. */
export const PASSES: [number, number, number][] = [
  [T.gen, 30, 0.84], [T.gen + 33, 24, 0.66], [T.gen + 59, 18, 0.47], [T.gen + 79, 14, 0.28], [T.gen + 95, 11, 0.12], [T.gen + 108, 10, 0],
  [T.gen2, 16, 0.7], [T.gen2 + 18, 13, 0.42], [T.gen2 + 33, 10, 0.18], [T.gen2 + 45, 9, 0],
];
