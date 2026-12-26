// Fonts and photographs, loaded once for whichever film asks first.
import { staticFile } from 'remotion';
import { assets, give } from './draw';
let load: Promise<unknown> | null = null;
export const stock = () => (load ??= Promise.all([
  ...([['CairoV', 'cairo', '200 1000'], ['AlexV', 'alexandria', '100 900'], ['MonoV', 'jetbrains-mono', '100 800']] as const).flatMap(([fam, base, weight]) => (fam === 'MonoV' ? (['latin'] as const) : (['arabic', 'latin'] as const)).map((s) => { const f = new FontFace(fam, `url(${staticFile(`fonts/${base}-${s}-wght-normal.woff2`)})`, { weight, unicodeRange: s === 'arabic' ? 'U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF' : 'U+0000-00FF,U+2000-200B,U+2010-206F' }); (document.fonts as unknown as Set<FontFace>).add(f); return f.load(); })),
  ...assets.map(async (n) => { const im = new Image(); im.src = staticFile(`collage/${n}.webp`); await im.decode(); give(n, im); }),
]));
