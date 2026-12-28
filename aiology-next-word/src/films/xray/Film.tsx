// AIOLOGY: five things never to type into an AI, seen through an airport scanner. Silent, 1080x1920, 30 fps, 120 BPM grid.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { frame } from './draw';
import { A, CUTS, T } from './time';

export const duration = T.end;
export const LOCKUP = A.mark;
export const JOINS = CUTS.map((at) => ({ at: at - 6, len: 14 }));
const RANGE = { arabic: 'U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF', latin: 'U+0000-00FF,U+2000-200B,U+2010-206F' };
const FACES: [string, string, string][] = [['CairoV', 'cairo-*-wght', '200 1000'], ['Alm', 'almarai-*-400', '400'], ['Alm', 'almarai-*-800', '800']];
let load: Promise<unknown> | null = null;
const fonts = () => (load ??= Promise.all(FACES.flatMap(([fam, file, weight]) => (['arabic', 'latin'] as const).map((s) => { const f = new FontFace(fam, `url(${staticFile(`fonts/${file.replace('*', s)}-normal.woff2`)})`, { weight, unicodeRange: RANGE[s] }); (document.fonts as unknown as Set<FontFace>).add(f); return f.load(); }))));

export const Film: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [ok, set] = useState(false), [h] = useState(() => delayRender('fonts'));
  useEffect(() => { void fonts().then(() => { set(true); continueRender(h); }); }, [h]);
  useLayoutEffect(() => { if (ok && ref.current) frame(ref.current.getContext('2d')!, f); }, [f, ok]);
  return <AbsoluteFill style={{ background: '#FFFFFF' }}><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} /></AbsoluteFill>;
};
