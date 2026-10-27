/* Aeonik (the app font) from public/fonts, copied there by scripts/snapshot.mjs. If it is missing the
   video falls back to an installed Aeonik, then SF Pro, as base.css does. */
import { continueRender, delayRender, staticFile } from 'remotion';
import snap from '../ui/screens.json';

const files = (snap as { fonts?: Record<string, string> }).fonts || {};

if (typeof document !== 'undefined' && Object.keys(files).length) {
  const handle = delayRender('Loading Aeonik');
  Promise.all(Object.entries(files).map(([weight, f]) =>
    new FontFace('Aeonik', `url(${staticFile(`fonts/${f}`)})`, { weight }).load().then(face => document.fonts.add(face))))
    .catch(err => console.warn('Aeonik failed to load, using the fallback font', err))
    .finally(() => continueRender(handle));
}

export const FONT_EN = 'Aeonik, "SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
// Arabic: the system family, as ../src/ar.css does: SF Arabic for Arabic letters, SF Pro for Latin and digits
export const FONT_AR = 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
// The video's own type follows the composition's language: Promo sets --tv-font on its root.
export const FONT = 'var(--tv-font)';
export const SF = '"SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
