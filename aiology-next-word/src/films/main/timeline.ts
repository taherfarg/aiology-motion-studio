// One timeline: every pose, title and join reads its frames from here (30 fps).
export const T = {
  hookLand: 9,
  slotIn: 12,
  khairFall: 62,
  khairLand: 75,
  toModel: 146,
  modelUp: 156,
  sentenceIn: 198,
  read1: 246,
  cols1: 298,
  pick1: 404,
  back: 486,
  flip: 518,
  read2: 548,
  cols2: 568,
  pick2: 632,
  loop: 690,
  written: 868,
  toLimit: 946,
  read3: 982,
  cols3: 1000,
  pick3: 1052,
  truth: 1112,
  toMark: 1206,
  lockup: 1207,
  lastLetter: 1250,
  end: 1368,
};

export type Step = { at: number; pick: number; words: [string, string, string, string]; p: [number, number, number, number]; win: number };
// The probabilities are illustrative (the film says so on screen); the rest of each distribution is "other words".
export const HOT: [number, number, number, number] = [54, 29, 6, 2];
export const COLD: [number, number, number, number] = [4, 8, 57, 23];
export const DRINKS: [string, string, string, string] = ['عصير', 'مية', 'شاي', 'سحلب'];
const lens = [48, 38, 30, 24, 20, 18];
const starts = lens.map((_, i) => T.loop + lens.slice(0, i).reduce((a, b) => a + b, 0));
const mk = (i: number, win: number, words: Step['words'], p: Step['p']): Step => ({ at: starts[i], pick: starts[i] + Math.round(lens[i] * 0.55), words, p, win });
export const STEPS: Step[] = [
  mk(0, 1, ['سخن', 'بالنعناع', 'بلبن', 'خفيف'], [24, 46, 13, 5]),
  mk(1, 0, ['في', 'مع', 'على', 'قدام'], [51, 19, 9, 6]),
  mk(2, 2, ['البيت', 'السرير', 'البلكونة', 'الشغل'], [27, 8, 44, 5]),
  mk(3, 3, ['وأقرا', 'وأسمع', 'وأنام', 'وأتفرج'], [18, 21, 9, 38]),
  mk(4, 1, ['مع', 'على', 'من', 'بعد'], [7, 71, 6, 3]),
  mk(5, 2, ['فيلم', 'ماتش', 'المطر', 'الشارع'], [22, 15, 42, 11]),
];
export const CITIES: [string, string, string, string] = ['ملبورن', 'سيدني', 'كانبرا', 'بيرث'];
export const CITY_P: [number, number, number, number] = [9, 55, 28, 2];
