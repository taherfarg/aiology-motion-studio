// AIOLOGY: where does your question go? The grown-up cut: solid worlds, real light, one lens. Silent, 1080x1920, 30 fps.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { useCairo } from '../main/Film';
import { frame } from './draw';
import { T } from './time';

export const duration = T.end;
export const LOCKUP = T.mark;
export const JOINS = [T.press, T.lift + 12, T.lift + 50, T.globe - 10, T.fibre - 10, T.hall - 24, T.board - 14, T.die, T.many, T.gather, T.back, T.home - 17, T.w2 - 8, T.w3 - 8, T.w4 - 8, T.line1 - 10, T.line2 - 14, T.mark - 20].map((at) => ({ at, len: 22 }));

export const Film: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), ok = useCairo();
  useLayoutEffect(() => { if (ok && ref.current) frame(ref.current.getContext('2d')!, f); }, [f, ok]);
  return <AbsoluteFill style={{ background: '#FFFFFF' }}><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} /></AbsoluteFill>;
};
