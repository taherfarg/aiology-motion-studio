// 30 fps on a 120 BPM grid: a beat is 15 frames. The film is silent; any 120 BPM track drops straight on.
export const B = 15;
/** hook, the bag, five things, why, what to do, through, the mark */
export const A = { hook: 0, bag: 90, five: 180, why: 480, how: 690, pass: 900, mark: 975 };
export const T = { end: 1080 };
/** first frame of each of the five */
export const FIVE = [0, 1, 2, 3, 4].map((i) => A.five + i * 60);
/** hard joins, for the review tools */
export const CUTS = [A.bag, ...FIVE, A.why, A.why + 105, A.why + 150, A.how, A.how + 90, A.how + 150, A.pass, A.mark];
