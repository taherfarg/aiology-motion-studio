// AIOLOGY: one of these is a lie. Type-led motion design, colour fields, one camera. Silent, 1080x1920, 30 fps.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { frame } from './draw';
import { T } from './time';

export const duration = T.end;
export const LOCKUP = T.mark;
export const JOINS = [T.c3 - 3, T.c2 - 3, T.c1 - 3, T.rev - 4, T.lie - 4, T.conf - 14, T.same - 2, T.why - 9, T.how - 16, T.stop + 4, T.wall - 2, T.dive - 8, T.turn - 7, T.flip - 2, T.ask - 6, T.nf - 2, T.trust - 7, T.mark - 6].map((at) => ({ at, len: 22 }));
let load: Promise<unknown> | null = null;
const fonts = () => (load ??= Promise.all((['arabic', 'latin'] as const).map((s) => { const f = new FontFace('CairoV', `url(${staticFile(`fonts/cairo-${s}-wght-normal.woff2`)})`, { weight: '200 1000', unicodeRange: s === 'arabic' ? 'U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF' : 'U+0000-00FF,U+2000-200B,U+2010-206F' }); (document.fonts as unknown as Set<FontFace>).add(f); return f.load(); })));

export const Film: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [ok, set] = useState(false), [h] = useState(() => delayRender('Cairo variable'));
  useEffect(() => { void fonts().then(() => { set(true); continueRender(h); }); }, [h]);
  useLayoutEffect(() => { if (ok && ref.current) frame(ref.current.getContext('2d')!, f); }, [f, ok]);
  return <AbsoluteFill style={{ background: '#FF5533' }}><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} /></AbsoluteFill>;
};
