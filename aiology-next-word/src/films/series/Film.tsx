// The eight talking films: one kit, eight sets of sheets. 1080x1920, 30 fps. The voice sets the time (timing/<name>.json).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { film, Film as Sheets, frame, give, held } from './kit';
import voice from './voice'; import fake from './fake'; import yes from './yes'; import forget from './forget';
import job from './job'; import study from './study'; import snap from './snap'; import terms from './terms';

const loads = new Map<string, Promise<unknown>>(), once = (k: string, go: () => Promise<unknown>) => { let p = loads.get(k); if (!p) loads.set(k, (p = go())); return p; };
const face = (fam: string, base: string, weight: string, s: 'arabic' | 'latin') => once(fam + s, async () => { const f = new FontFace(fam, `url(${staticFile(`fonts/${base}-${s}-wght-normal.woff2`)})`, { weight, unicodeRange: s === 'arabic' ? 'U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF' : 'U+0000-00FF,U+2000-200B,U+2010-206F' }); (document.fonts as unknown as Set<FontFace>).add(f); await f.load(); });
const stock = (assets: string[]) => Promise.all([...(['arabic', 'latin'] as const).flatMap((s) => [face('CairoV', 'cairo', '200 1000', s), face('AlexV', 'alexandria', '100 900', s)]), face('MonoV', 'jetbrains-mono', '100 800', 'latin'), ...assets.filter((n) => !held.has(n)).map((n) => once('pic ' + n, async () => { const im = new Image(); im.src = staticFile(`collage/${n}.webp`); await im.decode(); give(n, im); }))]);

const make = (F: Sheets) => {
  const Film: React.FC = () => {
    const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [ok, set] = useState(false), [h] = useState(() => delayRender('fonts and photographs'));
    useEffect(() => { void stock(F.assets).then(() => { set(true); continueRender(h); }); }, [h]);
    useLayoutEffect(() => { if (ok && ref.current) { film(F); frame(ref.current.getContext('2d')!, f); } }, [f, ok]);
    return <AbsoluteFill style={{ background: F.pal.paper }}><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} /></AbsoluteFill>;
  };
  return { component: Film, duration: F.time.end, fps: 30, width: 1080, height: 1920 };
};
export const SERIES = Object.fromEntries([voice, fake, yes, forget, job, study, snap, terms].map((F) => ['say-' + F.name, make(F)]));
