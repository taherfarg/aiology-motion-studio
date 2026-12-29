// The films in this project. Each registers as its own composition (and is reachable by the Sheet).
import type React from 'react';
import { Film, duration } from './films/main/Film';
import { Film as Diffusion, duration as diffusionDuration } from './films/diffusion/Film';
import { Film as Journey, duration as journeyDuration } from './films/journey/Film';
import { Film as Signal, duration as signalDuration } from './films/signal/Film';
import { Film as Lie, duration as lieDuration } from './films/lie/Film';
import { Film as Collage, duration as collageDuration } from './films/collage/Film';
import { Film as Studio, duration as studioDuration } from './films/studio/Film';
import { Film as Xray, duration as xrayDuration } from './films/xray/Film';
import { SERIES } from './films/series/Film';
import { ReelType, reelTypeDuration } from './films/library/ReelType';
import { ReelTurns, reelTurnsDuration } from './films/library/ReelTurns';
import { ReelFx, reelFxDuration } from './films/library/ReelFx';
import { ReelCamera, reelCameraDuration } from './films/library/ReelCamera';
import { ReelUi, reelUiDuration } from './films/library/ReelUi';
import { ReelHosts, reelHostsDuration } from './films/library/ReelHosts';
import { ReelObjects, reelObjectsDuration } from './films/library/ReelObjects';
import { ReelGrounds, reelGroundsDuration } from './films/library/ReelGrounds';
import { ReelDesigns, reelDesignsDuration } from './films/library/ReelDesigns';

export const FILMS: Record<string, { component: React.FC; duration: number; fps: number; width?: number; height?: number }> = {
  // a vertical film: add width: 1080, height: 1920 (and lay the film out for that frame)
  main: { component: Film, duration, fps: 30, width: 1080, height: 1920 },
  diffusion: { component: Diffusion, duration: diffusionDuration, fps: 30, width: 1080, height: 1920 },
  journey: { component: Journey, duration: journeyDuration, fps: 30, width: 1080, height: 1920 },
  signal: { component: Signal, duration: signalDuration, fps: 30, width: 1080, height: 1920 },
  lie: { component: Lie, duration: lieDuration, fps: 30, width: 1080, height: 1920 },
  collage: { component: Collage, duration: collageDuration, fps: 30, width: 1080, height: 1920 },
  studio: { component: Studio, duration: studioDuration, fps: 30, width: 1080, height: 1920 },
  xray: { component: Xray, duration: xrayDuration, fps: 30, width: 1080, height: 1920 },
  // the talking films, one for each voice/series/<name>.json
  ...SERIES,
  // the motion library's reels: every piece of a category, named, in catalogue order (frames.mjs library --strip <Name>)
  'library-type': { component: ReelType, duration: reelTypeDuration, fps: 30 },
  'library-turns': { component: ReelTurns, duration: reelTurnsDuration, fps: 30 },
  'library-fx': { component: ReelFx, duration: reelFxDuration, fps: 30 },
  'library-camera': { component: ReelCamera, duration: reelCameraDuration, fps: 30 },
  'library-ui': { component: ReelUi, duration: reelUiDuration, fps: 30 },
  'library-hosts': { component: ReelHosts, duration: reelHostsDuration, fps: 30 },
  'library-objects': { component: ReelObjects, duration: reelObjectsDuration, fps: 30 },
  'library-grounds': { component: ReelGrounds, duration: reelGroundsDuration, fps: 30 },
  'library-designs': { component: ReelDesigns, duration: reelDesignsDuration, fps: 30 },
};
