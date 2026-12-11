import React from 'react';
import { Composition, getInputProps } from 'remotion';
import { Promo } from './Video';
import TL from './timeline.json';
import { TourAR, TOUR_DURATION } from './tour/TourAR';

// 30 fps by default; render with --props='{"fps":60}' for 60 fps (all timing is in seconds)
const fps = Number(getInputProps().fps) || 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Tragram-9x16" component={Promo} width={1080} height={1920} fps={fps} durationInFrames={Math.round(TL.duration * fps)} defaultProps={{ lang: 'en' as const }} />
    <Composition id="Tragram-16x9" component={Promo} width={1920} height={1080} fps={fps} durationInFrames={Math.round(TL.duration * fps)} defaultProps={{ lang: 'en' as const }} />
    {/* Arabic: the app's Arabic screens, right to left, with the Arabic voice-over (audio/mix-ar.wav) */}
    <Composition id="Tragram-AR-9x16" component={Promo} width={1080} height={1920} fps={fps} durationInFrames={Math.round(TL.duration * fps)} defaultProps={{ lang: 'ar' as const }} />
    <Composition id="Tragram-AR-16x9" component={Promo} width={1920} height={1080} fps={fps} durationInFrames={Math.round(TL.duration * fps)} defaultProps={{ lang: 'ar' as const }} />
    {/* the app from A to Z in Arabic (src/tour); silent preview until the voice is complete */}
    <Composition id="Tragram-Tour-AR" component={TourAR} width={1920} height={1080} fps={fps} durationInFrames={Math.round(TOUR_DURATION * fps)} />
  </>
);
