/* A touch: a soft dot that presses in, then a ring that spreads. Drawn in screen points inside <Phone over>,
   or inside a card (w = the card's width). x is the English position: Arabic screens are mirrored, so is the tap. */
import React from 'react';
import { useLang } from '../lib/lang';
import { E, prog } from '../lib/time';

export const Tap: React.FC<{ t: number; at: number; x: number; y: number; w?: number }> = ({ t, at, x: x0, y, w = 440 }) => {
  const { ar } = useLang();
  const x = ar ? w - x0 : x0;
  const k = prog(t, at - 0.18, at + 0.55);
  if (k <= 0 || k >= 1) return null;
  const press = prog(t, at - 0.18, at), ring = E.out(prog(t, at, at + 0.55));
  const dot = press < 1 ? E.out(press) : 1 - E.inOut(prog(t, at + 0.05, at + 0.35));
  return (
    <>
      <div style={{ position: 'absolute', left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: 'rgba(255,255,255,.28)', boxShadow: '0 0 0 1px rgba(255,255,255,.35)', opacity: dot, transform: `scale(${0.6 + 0.4 * dot})` }} />
      {ring > 0 && <div style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 50, border: '2px solid rgba(160,200,255,.8)', opacity: 1 - ring, transform: `scale(${0.4 + 0.9 * ring})` }} />}
    </>
  );
};
