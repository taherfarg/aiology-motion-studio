// AIOLOGY: twelve paper posters about asking better. Photo cut-outs, paper, two inks. Silent, 1080x1920, 30 fps, 120 BPM grid.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { frame } from './draw';
import { stock } from './stock';
import { AT, T } from './time';

export const duration = T.end;
export const LOCKUP = AT[11];
export const JOINS = AT.slice(1).map((at) => ({ at: at - 5, len: 16 }));

export const Film: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [ok, set] = useState(false), [h] = useState(() => delayRender('fonts and photographs'));
  useEffect(() => { void stock().then(() => { set(true); continueRender(h); }); }, [h]);
  useLayoutEffect(() => { if (ok && ref.current) frame(ref.current.getContext('2d')!, f); }, [f, ok]);
  return <AbsoluteFill style={{ background: '#EFE4CB' }}><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} /></AbsoluteFill>;
};
