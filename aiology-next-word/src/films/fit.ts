// Used when a film runs as a template: a new line takes the room of the line it replaces, never more.
const map = () => (globalThis as { WORDS?: Record<string, string> }).WORDS;
/** the words this line stands in for, if it was swapped in */
export const was = (t: string) => { const m = map(); return m && Object.hasOwn(m, t) ? m[t] : undefined; };
/** a word without its punctuation */
export const bare = (w: string) => w.replace(/[؟?…،.!]/g, '');
/** how much to shrink `t` so it is no wider than what it replaces; `wide` measures a line */
export const fitK = (t: string, wide: (t: string) => number) => { const o = was(t); return o === undefined ? 1 : Math.min(1, wide(o) / Math.max(1e-6, wide(t))); };
