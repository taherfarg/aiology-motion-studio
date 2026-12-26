// AIOLOGY: where does your question go? One lens, no cuts. Silent, 1080x1920, 30 fps.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { useCairo } from '../main/Film';
import { frame } from './draw';
import { K } from './engine';
import { T } from './timeline';

export const duration = T.end;
export const LOCKUP = T.mark;
export const JOINS = [T.out, T.out + 27, T.out + 51, T.earth - 16, T.sea - 10, T.tunnel - 16, T.dc - 16, T.hall - 14, T.board - 14, T.core - 14, T.many, T.implode, T.rewind, T.home - 30, T.close].map((at) => ({ at, len: 22 }));

export const Film: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), ok = useCairo();
  useLayoutEffect(() => { if (ok && ref.current) frame(ref.current.getContext('2d')!, f); }, [f, ok]);
  return <AbsoluteFill style={{ background: K.coral }}><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} /></AbsoluteFill>;
};
