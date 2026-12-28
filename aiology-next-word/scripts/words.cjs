// A template is a film plus a list of its words. This swaps the words (and colours) into the film's source as it is bundled;
// the film's own files never change. Also a webpack loader, so Remotion (Studio and render) sees the same swap: WORDS=videos/x.json
const fs = require('fs'), path = require('path'), ts = require('typescript');
const ROOT = path.resolve(__dirname, '..'), AR = /[\u0600-\u06ff]/;
/** @returns {{ template: string, words: Map<string, string>, colors: Map<string, string>, look?: number[] }} */
const load = (file) => {
  let j; try { j = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw new Error(`${file}: ${e.message}\nالملف فيه غلطة كتابة (غالبًا فاصلة أو علامة تنصيص ناقصة).`); }
  const pairs = (l) => new Map((l ?? []).filter((p) => p.from !== p.to).map((p) => [p.from, p.to])), words = pairs(j.words), colors = new Map([...pairs(j.colors)].map(([a, b]) => [a.toLowerCase(), b]));
  for (const [a, b] of words) if (typeof b !== 'string' || !b.trim()) throw new Error(`${file}: السطر «${a}» مالوش كلام جديد. اكتب كلام أو سيبه زي ما كان.`);
  for (const [, b] of colors) if (!/^#[0-9a-f]{6}$/i.test(b)) throw new Error(`${file}: اللون ${b} لازم يكون بالشكل #RRGGBB`);
  return { template: j.template, words, colors, look: j.look };
};
const isFilm = (f) => { const r = path.relative(path.join(ROOT, 'src', 'films'), f); return !r.startsWith('..') && !path.isAbsolute(r) && /\.tsx?$/.test(f); };
const strings = (src, file) => { const out = [], sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS); (function go(n) { if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) out.push(n); ts.forEachChild(n, go); })(sf); return out; };
const swap = (src, file, t) => {
  if (path.basename(file) === 'fit.ts') return `(globalThis as { WORDS?: unknown }).WORDS = ${JSON.stringify(was(t))};\n${src}`; if (!t.words.size && !t.colors.size) return src; const cuts = [];
  for (const n of strings(src, file)) { const was = n.text, now = t.words.get(was) ?? t.colors.get(was.toLowerCase()); if (now === undefined) continue; const q = JSON.stringify(now), p = n.parent; cuts.push([n.getStart(), n.getEnd(), ts.isJsxAttribute(p) ? `{${q}}` : q]); }
  return cuts.sort((a, b) => b[0] - a[0]).reduce((s, [a, b, q]) => s.slice(0, a) + q + s.slice(b), src);
};
/** new words -> the words they stand in for: a film shrinks a longer line to the old one's width */
const was = (t) => Object.fromEntries([...t.words].map(([a, b]) => [b, a]));
module.exports = function (src) { const t = load(path.resolve(process.env.WORDS)); this.addDependency?.(path.resolve(process.env.WORDS)); return isFilm(this.resourcePath) ? swap(src, this.resourcePath, t) : src; };
Object.assign(module.exports, { AR, ROOT, isFilm, load, strings, swap, was });
