/* Small helpers the scenes share for UI choreography. */
import { E, prog } from './time';

/** typing `full` from t0, one character every dt (spaces and separators are free); the key pressed right now */
export function typing(t: number, t0: number, full: string, dt: number) {
  let at = t0, out = '', pressed: string | null = null;
  for (const ch of full) {
    const free = !/[0-9A-Za-z•]/.test(ch);
    if (!free) {
      if (t < at) break;
      if (t < at + 0.11) pressed = ch;
      at += dt;
    }
    out += ch;
  }
  if (t < t0) out = '';
  return { text: out.replace(/\s+$/, ''), pressed, done: out.length === full.length };
}

/** iOS caret blink (on while typing, then 0.5 s on / 0.5 s off) */
export const caret = (t: number) => (Math.floor(t * 2) % 2 === 0 ? 1 : 0);

/** a pop-out's life: k eases in (with overshoot kb), ko eases out */
export const life = (t: number, tIn: number, tOut = 1e9, dur = 0.6, outDur = 0.4) => ({
  k: E.out(prog(t, tIn, tIn + dur)),
  kb: E.back(prog(t, tIn, tIn + dur)),
  ko: E.inOut(prog(t, tOut, tOut + outDur)),
  on: t >= tIn - 0.02 && t <= tOut + outDur,
});

/** iOS number pad key index (screens.js keyboard): 1-9 → 0-8, '.' → 9, 0 → 10 */
export const keyIndex = (ch: string | null) => (ch === null ? -1 : ch === '0' ? 10 : ch === '.' ? 9 : /[1-9]/.test(ch) ? +ch - 1 : -1);
