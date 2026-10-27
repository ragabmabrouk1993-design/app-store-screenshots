/* The Tragram promo: one composition that lays itself out for 9:16 or 16:9 (see lib/layout.ts), in English or
   Arabic (lib/lang.ts). Scene timing comes from timeline.json, which the audio mix reads too. */
import React from 'react';
import { AbsoluteFill, Html5Audio, getInputProps, staticFile } from 'remotion';
import './lib/fonts';
import { FONT, FONT_AR, FONT_EN } from './lib/fonts';
import { Lang, LangContext } from './lib/lang';
import { useLayout } from './lib/layout';
import { E, SC, kf, useT } from './lib/time';
import { Backdrop } from './components/Backdrop';
import { Sprite } from './components/UI';
import { S1Problem } from './scenes/S1Problem';
import { S2Meet } from './scenes/S2Meet';
import { S3Telegram } from './scenes/S3Telegram';
import { S4MT } from './scenes/S4MT';
import { S5Rules } from './scenes/S5Rules';
import { S6Signal } from './scenes/S6Signal';
import { S7Control } from './scenes/S7Control';
import { S8Brand } from './scenes/S8Brand';

const near = (t: number, [a, b]: [number, number], pre = 0, post = 0.1) => t >= a - pre && t < b + post;

export const Promo: React.FC<{ lang?: Lang }> = ({ lang = 'en' }) => (
  <LangContext.Provider value={lang}>
    <Film lang={lang} />
  </LangContext.Provider>
);

const Film: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = useT();
  const { W, H, pick, X } = useLayout();
  const audio = getInputProps().audio !== false;
  // backdrop: the ring centre and the light follow each scene's subject
  const phoneX = pick(W / 2, W * 0.67), phoneY = pick(H * 0.62, H * 0.56);
  const logoY = pick(640, 300), brandY = pick(597, 246);
  const ringX = kf(t, [[0, phoneX], [4.4, phoneX], [4.5, W / 2, E.out], [9.8, W / 2], [10.4, phoneX], [26.7, phoneX], [27.3, W / 2], [34.3, W / 2], [34.8, phoneX], [38.3, phoneX], [38.5, W / 2, E.out]]);
  const ringY = kf(t, [[0, pick(H * 0.67, H * 0.56)], [4.4, pick(H * 0.67, H * 0.56)], [4.5, logoY, E.out], [9.8, logoY], [10.4, phoneY], [26.7, phoneY], [27.3, H * 0.55], [34.3, H * 0.55], [34.8, phoneY], [38.3, phoneY], [38.5, brandY, E.out]]);
  const dark = kf(t, [[0, 0.8], [1.2, 0.55], [3.8, 0.5], [4.45, 0.92, E.in], [4.6, 0.15, E.out], [6, 0], [26.8, 0], [27.05, 0.35, E.in], [27.5, 0.1], [38.2, 0.1], [38.45, 0.7, E.in], [38.6, 0, E.out]]);
  const glow = kf(t, [[0, 0.45], [4.4, 0.5], [4.6, 1.35, E.out], [8, 1.05], [27, 1.05], [27.3, 0.8], [34.3, 0.8], [34.8, 1.0], [38.4, 1.0], [38.6, 1.4, E.out], [41, 1.2]]);
  const line = kf(t, [[0, 0], [4.5, 0], [6.5, 0.45], [27, 0.45], [27.4, 0.18], [34.3, 0.18], [34.8, 0.4], [38.4, 0.4], [39.5, 0.6]]);
  const rings = kf(t, [[0, 0.35], [4.5, 0.35], [4.6, 1], [26.9, 1], [27.3, 0.55], [34.3, 0.55], [34.8, 1]]);
  return (
    <AbsoluteFill style={{ background: '#03050B', ['--tv-font' as string]: lang === 'ar' ? FONT_AR : FONT_EN, fontFamily: FONT, overflow: 'hidden' }}>
      <Sprite />
      <Backdrop t={t} ringX={X(ringX)} ringY={ringY} ringOpacity={rings} lineOpacity={line} glow={glow} dark={dark} pulses={[SC.meet[0], SC.brand[0]]} dots={kf(t, [[38.3, 1], [38.8, 0]])} />
      {near(t, SC.problem) && <S1Problem t={t} />}
      {near(t, SC.meet, 0, 0.2) && <S2Meet t={t} t0={SC.meet[0]} t1={SC.meet[1]} />}
      {near(t, SC.telegram, 0, 0.05) && <S3Telegram t={t} t0={SC.telegram[0]} t1={SC.telegram[1]} />}
      {near(t, SC.mt) && <S4MT t={t} t0={SC.mt[0]} t1={SC.mt[1]} />}
      {near(t, SC.rules) && <S5Rules t={t} t0={SC.rules[0]} t1={SC.rules[1]} />}
      {near(t, SC.signal) && <S6Signal t={t} t0={SC.signal[0]} t1={SC.signal[1]} />}
      {near(t, SC.control) && <S7Control t={t} t0={SC.control[0]} t1={SC.control[1]} />}
      {near(t, SC.brand) && <S8Brand t={t} t0={SC.brand[0]} t1={SC.brand[1]} />}
      {/* the film opens out of black */}
      {t < 0.45 && <AbsoluteFill style={{ background: '#000', opacity: 1 - E.out(t / 0.45) }} />}
      {audio && <Html5Audio src={staticFile(lang === 'ar' ? 'audio/mix-ar.wav' : 'audio/mix.wav')} />}
    </AbsoluteFill>
  );
};
