import { useContext } from 'react';
import { useVideoConfig } from 'remotion';
import { LangContext } from './lang';

/* Both formats share every scene. Scenes place things with pick(portrait, landscape).
   Safe area: Reels, TikTok and Shorts cover the top ~11%, the bottom ~20% and a ~12% strip on the right
   in 9:16, so headlines and key UI stay inside SAFE.
   Arabic mirrors the composition: scenes keep their English coordinates, and Phone, Float, Headline, Flow and
   Tap mirror themselves. Anything a scene positions by hand goes through X() (positions) and S() (angles). */
export const useLayout = () => {
  const { width: W, height: H } = useVideoConfig();
  const ar = useContext(LangContext) === 'ar';
  const portrait = H > W;
  const SAFE = portrait
    ? { top: 210, bottom: H - 400, left: 90, right: W - 150 }
    : { top: 90, bottom: H - 90, left: 140, right: W - 140 };
  return {
    W, H, portrait, SAFE, ar,
    pick: <T,>(p: T, l: T) => (portrait ? p : l),
    /** a horizontal position, mirrored in Arabic */
    X: (x: number) => (ar ? W - x : x),
    /** a rotation about the vertical or the view axis, mirrored in Arabic */
    S: (a: number) => (ar ? -a : a),
  };
};
