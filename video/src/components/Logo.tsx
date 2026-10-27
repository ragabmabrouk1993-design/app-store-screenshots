/* The Tragram ribbon logo and wordmark with the app's splash animation (splash/splash.html), driven by time:
   soft-edged masks draw the upper ribbon left to right, then the fold and the lower ribbon down to the tip,
   a highlight travels with each reveal, and a light sweep finishes it. Geometry and gradients come from the
   splash file via the snapshot, unchanged. */
import React from 'react';
import { SNAP } from './UI';
import { E, bell, lerp, prog } from '../lib/time';

const L = (SNAP as unknown as { logo: LogoData }).logo;
type Grad = { x1: number; y1: number; x2: number; y2: number; stops: Array<[number, string]> };
type LogoData = {
  shapes: { top: string; fold: string; stem: string };
  reveal: { top: string; low: string; topRange: [number, number]; lowRange: [number, number] };
  grads: { top: Grad; fold: Grad; stem: Grad };
  wordmark: { transform: string; letters: string[] };
};

const G: React.FC<{ id: string; g: Grad }> = ({ id, g }) => (
  <linearGradient id={id} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} gradientUnits="userSpaceOnUse">
    {g.stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
  </linearGradient>
);

// the logo spans 0..844 x 0..648 in its own units
export const LOGO_W = 844, LOGO_H = 648;

export type SymbolProps = {
  id: string;        // unique per instance (SVG ids)
  t: number;         // seconds since the draw started (splash timing); large = fully drawn
  width: number;     // px
  speed?: number;    // 1 = the splash's pace
  glow?: number;     // soft bloom behind the logo, 0..1
  sweepAt?: number;  // when the light sweep runs (seconds, splash time); default as the splash
};

export const LogoSymbol: React.FC<SymbolProps> = ({ id, t, width, speed = 1, glow = 0, sweepAt = 2.2 }) => {
  const s = t * speed;
  const kTop = E.draw(prog(s, 0.05, 0.85)), kLow = E.flow(prog(s, 0.42, 1.68));
  const reveal = (range: [number, number], k: number) => Math.max(0, lerp(range[0], range[1], k));
  const pTop = reveal(L.reveal.topRange, kTop), pLow = reveal(L.reveal.lowRange, kLow);
  const HL = 120, F = 9 * 2.5;
  const ks = prog(s, sweepAt, sweepAt + 0.52);
  const sweepX = lerp(-260, 1100, E.sweep(ks));
  const pad = 140;
  const h = width * (LOGO_H / LOGO_W);
  return (
    <svg width={width + (2 * pad * width) / LOGO_W} height={h + (2 * pad * width) / LOGO_W} viewBox={`${-pad} ${-pad} ${LOGO_W + 2 * pad} ${LOGO_H + 2 * pad}`}
      style={{ display: 'block', overflow: 'visible', margin: -(pad * width) / LOGO_W }}>
      <defs>
        <G id={`${id}-gt`} g={L.grads.top} /><G id={`${id}-gf`} g={L.grads.fold} /><G id={`${id}-gs`} g={L.grads.stem} />
        <path id={`${id}-shTop`} d={L.shapes.top} /><path id={`${id}-shFold`} d={L.shapes.fold} /><path id={`${id}-shStem`} d={L.shapes.stem} />
        <path id={`${id}-pTop`} d={L.reveal.top} /><path id={`${id}-pLow`} d={L.reveal.low} />
        <clipPath id={`${id}-cTop`}><use href={`#${id}-shTop`} /></clipPath>
        <clipPath id={`${id}-cLow`}><use href={`#${id}-shFold`} /><use href={`#${id}-shStem`} /></clipPath>
        <clipPath id={`${id}-cAll`}><use href={`#${id}-shTop`} /><use href={`#${id}-shFold`} /><use href={`#${id}-shStem`} /></clipPath>
        <filter id={`${id}-feather`} filterUnits="userSpaceOnUse" x="-600" y="-600" width="2100" height="1900"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`${id}-soft`} filterUnits="userSpaceOnUse" x="-600" y="-600" width="2100" height="1900"><feGaussianBlur stdDeviation="26" /></filter>
        <filter id={`${id}-bloom`} filterUnits="userSpaceOnUse" x="-600" y="-600" width="2100" height="1900"><feGaussianBlur stdDeviation="60" /></filter>
        <mask id={`${id}-mTop`} maskUnits="userSpaceOnUse" x="-600" y="-600" width="2100" height="1900">
          <g transform="translate(0 97) skewX(-45) translate(0 -97)" filter={`url(#${id}-feather)`}>
            <use href={`#${id}-pTop`} fill="none" stroke="#fff" strokeWidth="300" strokeDasharray={`${pTop.toFixed(2)} 99999`} />
          </g>
        </mask>
        <mask id={`${id}-mLow`} maskUnits="userSpaceOnUse" x="-600" y="-600" width="2100" height="1900">
          <g filter={`url(#${id}-feather)`}>
            <use href={`#${id}-pLow`} fill="none" stroke="#fff" strokeWidth="460" strokeDasharray={`${pLow.toFixed(2)} 99999`} />
          </g>
        </mask>
        <linearGradient id={`${id}-sw`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask={`url(#${id}-mLow)`}>
        {glow > 0 && <use href={`#${id}-shStem`} fill="#0AA8F5" opacity={glow} filter={`url(#${id}-bloom)`} />}
        <use href={`#${id}-shFold`} fill={`url(#${id}-gf)`} />
        <use href={`#${id}-shStem`} fill={`url(#${id}-gs)`} />
        <g clipPath={`url(#${id}-cLow)`}>
          <use href={`#${id}-pLow`} fill="none" stroke="#E8FBFF" strokeWidth="460" filter={`url(#${id}-soft)`}
            strokeDasharray={`${HL} 99999`} strokeDashoffset={-(pLow - HL - F)} opacity={pLow > 0 ? 0.26 * bell(kLow) : 0} style={{ mixBlendMode: 'screen' }} />
        </g>
      </g>
      <g mask={`url(#${id}-mTop)`}>
        {glow > 0 && <use href={`#${id}-shTop`} fill="#1A69F1" opacity={glow} filter={`url(#${id}-bloom)`} />}
        <use href={`#${id}-shTop`} fill={`url(#${id}-gt)`} />
        <g clipPath={`url(#${id}-cTop)`}>
          <g transform="translate(0 97) skewX(-45) translate(0 -97)">
            <use href={`#${id}-pTop`} fill="none" stroke="#E8FBFF" strokeWidth="300" filter={`url(#${id}-soft)`}
              strokeDasharray={`${HL} 99999`} strokeDashoffset={-(pTop - HL - F)} opacity={pTop > 0 ? 0.3 * bell(kTop) : 0} style={{ mixBlendMode: 'screen' }} />
          </g>
        </g>
      </g>
      <g clipPath={`url(#${id}-cAll)`}>
        <rect x={sweepX} y="-300" width="160" height="1300" fill={`url(#${id}-sw)`} opacity={0.16 * bell(ks)} transform="rotate(18 422 322)" style={{ mixBlendMode: 'screen' }} />
      </g>
    </svg>
  );
};

// wordmark letters span x 2..808, y -150..53 in their own units
export const WM = { x0: 0, y0: -152, w: 810, h: 208, cap: 149.6 };

/** "Tragram" wordmark; letters rise and come into focus one after another (splash timing: 65 ms apart) */
export const Wordmark: React.FC<{ t: number; width: number; stagger?: number; dur?: number; color?: string }> = ({ t, width, stagger = 0.065, dur = 0.55, color = '#F4F7FB' }) => (
  <svg width={width} height={width * (WM.h / WM.w)} viewBox={`${WM.x0} ${WM.y0} ${WM.w} ${WM.h}`} style={{ display: 'block', overflow: 'visible' }}>
    {L.wordmark.letters.map((d, i) => {
      const k = E.letter(prog(t, i * stagger, i * stagger + dur));
      return <path key={i} d={d} fill={color} opacity={k} transform={`translate(0 ${(57 * (1 - k)).toFixed(2)})`}
        style={{ filter: k < 0.999 ? `blur(${(7 * (1 - k)).toFixed(2)}px)` : undefined }} />;   // blur is in wordmark units
    })}
  </svg>
);
