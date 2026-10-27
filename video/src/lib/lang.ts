/* The video's language. Each composition passes its own (Tragram-AR-* are Arabic); scenes read it with useLang().
   Arabic follows the Arabic screenshot set (../src/ar.css): the app's own Arabic screens, right to left,
   one system type family (SF Arabic with SF Pro for Latin and digits), no letter-spacing on Arabic text. */
import { createContext, useContext } from 'react';
import { VO, VO_AR } from './time';

export type Lang = 'en' | 'ar';
export const LangContext = createContext<Lang>('en');

export const useLang = () => {
  const lang = useContext(LangContext);
  const ar = lang === 'ar';
  return {
    lang, ar,
    /** the English or the Arabic value */
    L: <T,>(en: T, arabic: T) => (ar ? arabic : en),
    /** letter-spacing: Arabic letters join, so tracking would pull them apart */
    ls: (v: string) => (ar ? '0' : v),
    /** 1, or -1 in Arabic: in-app pushes and sweeps run the other way in right-to-left iOS */
    flow: ar ? -1 : 1,
    dir: (ar ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
    /** when each voice line starts (timeline.json vo / vo_ar) */
    vo: ar ? VO_AR : VO,
  };
};
