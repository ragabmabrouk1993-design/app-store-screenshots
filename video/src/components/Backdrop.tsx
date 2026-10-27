/* The alt set's background (alt.css + deco.js rings/wave), alive: glows drift, the signal rings breathe and can
   send out a pulse, and the blue-to-cyan price line scrolls slowly. Everything is sized from the 440 pt canvas. */
import React, { useMemo } from 'react';
import { useLayout } from '../lib/layout';
import { clamp, prog, E, wobble } from '../lib/time';

export type BackdropProps = {
  t: number;
  ringX: number; ringY: number;  // ring centre in composition px
  ringOpacity: number;
  lineOpacity: number;
  glow: number;                  // overall glow strength 0..1.4
  dark: number;                  // extra darkness 0..1 (scene 1)
  pulses: number[];              // times at which a ring pulse starts
  dots?: number;                 // opacity of the points riding the rings
};

// deco.js wave: y(x) of the price line on the 440 x 952 canvas, panorama 8 screens wide
const waveY = (x: number) => 712 - 0.03 * x + 46 * Math.sin(x / 165 + 0.6) + 19 * Math.sin(x / 61 + 1.7) + 7 * Math.sin(x / 23 + 0.4);
const wavePath = () => {
  const pts: Array<[number, number]> = [];
  for (let x = -40; x <= 440 * 8 + 40; x += 8) pts.push([x, waveY(x)]);
  let d = `M${pts[0][0]},${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[k - 1] || pts[k], p1 = pts[k], p2 = pts[k + 1], p3 = pts[k + 2] || p2;
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1].toFixed(1)}`;
  }
  return d;
};

export const Backdrop: React.FC<BackdropProps> = ({ t, ringX, ringY, ringOpacity, lineOpacity, glow, dark, pulses, dots = 1 }) => {
  const { W, H, portrait } = useLayout();
  const u = (portrait ? W : H * 0.62) / 440;      // px per canvas pt
  const d = useMemo(wavePath, []);
  const g1x = 50 + wobble(t, 1, 0.35) * 8, g2y = 60 + wobble(t, 2, 0.3) * 6, g3y = 76 + wobble(t, 3, 0.28) * 7;
  const N = 8, r0 = 120 * u, st = 64 * u;
  // the price line scrolls left and gently rises and falls
  const lineShift = (t * 26) % (440 * 4);
  const lineH = 440 * (H / W);                    // viewBox height that keeps the line undistorted
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#03050B' }}>
      <div style={{
        position: 'absolute', inset: 0, opacity: clamp(glow, 0, 1.4) / 1.4 * 0.75 + 0.25,
        background: [
          `radial-gradient(${portrait ? '62% 28%' : '46% 46%'} at ${g1x}% 0%, rgba(38,104,255,${0.36 * glow}) 0%, rgba(38,104,255,0) 100%)`,
          `radial-gradient(${portrait ? '46% 30%' : '30% 50%'} at 4% ${g2y}%, rgba(26,105,241,${0.30 * glow}) 0%, rgba(26,105,241,0) 100%)`,
          `radial-gradient(${portrait ? '44% 28%' : '30% 46%'} at 98% ${g3y}%, rgba(45,200,255,${0.16 * glow}) 0%, rgba(45,200,255,0) 100%)`,
          'linear-gradient(180deg, #070B18 0%, #03050B 55%, #060A15 100%)',
        ].join(','),
      }} />
      {/* dot grid, as .canvas.alt .bgdots */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.9,
        backgroundImage: `radial-gradient(rgba(140,180,255,.2) ${1 * u}px, transparent ${1.3 * u}px)`,
        backgroundSize: `${18 * u}px ${18 * u}px`, backgroundPosition: `${4 * u}px ${(6 * u + t * 6) % (18 * u)}px`,
        WebkitMaskImage: `radial-gradient(${portrait ? '85% 34% at 50% 12%' : '60% 60% at 50% 20%'}, #000 0%, rgba(0,0,0,.3) 60%, transparent 100%)`,
      }} />
      {/* signal rings */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: ringOpacity }}>
        <defs>
          <radialGradient id="bd-rg" gradientUnits="userSpaceOnUse" cx={ringX} cy={ringY} r={r0 + st * N}>
            <stop offset="0" stopColor="#1A69F1" stopOpacity=".34" /><stop offset=".45" stopColor="#1A69F1" stopOpacity=".1" /><stop offset="1" stopColor="#1A69F1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={ringX} cy={ringY} r={r0 + st * N} fill="url(#bd-rg)" />
        {Array.from({ length: N }, (_, k) => {
          const breathe = 1 + 0.012 * Math.sin(t * 1.4 - k * 0.6);
          return <circle key={k} cx={ringX} cy={ringY} r={(r0 + k * st) * breathe} fill="none" stroke="#5B95FF"
            strokeOpacity={0.46 * (1 - k / N) + 0.07} strokeWidth={(k % 2 ? 1 : 1.4) * u * 0.8}
            strokeDasharray={k % 2 ? `${3 * u} ${7 * u}` : undefined} strokeDashoffset={k % 2 ? -t * 6 * u * (k % 4 === 1 ? 1 : -1) : 0} />;
        })}
        {[[1, -62], [2, 208], [3, -28], [4, 156], [5, 18], [6, 236]].map(([k, deg]) => {
          const a = (deg + t * (k % 2 ? 4 : -3)) * Math.PI / 180, r = r0 + k * st;
          return <g key={k} opacity={dots}><circle cx={ringX + r * Math.cos(a)} cy={ringY + r * Math.sin(a)} r={8 * u} fill="#5CD3FF" opacity=".2" />
            <circle cx={ringX + r * Math.cos(a)} cy={ringY + r * Math.sin(a)} r={2.8 * u} fill="#CFF3FF" /></g>;
        })}
        {pulses.map((p, i) => {
          const k = prog(t, p, p + 1.8);
          if (k <= 0 || k >= 1) return null;
          const r = r0 * 0.4 + E.out(k) * st * 9;
          return <circle key={i} cx={ringX} cy={ringY} r={r} fill="none" stroke="#7FB4FF" strokeOpacity={0.55 * (1 - k)} strokeWidth={(2.4 - 1.6 * k) * u} />;
        })}
      </svg>
      {/* price line (deco.js wave, neon tone) */}
      <svg width={W} height={H} viewBox={`${lineShift} ${portrait ? 0 : 230} 440 ${portrait ? lineH : 440 * (H / W)}`} preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, opacity: lineOpacity }}>
        <defs>
          <linearGradient id="bd-wg" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="952"><stop offset="0" stopColor="#2F7BFF" stopOpacity=".16" /><stop offset="1" stopColor="#2F7BFF" stopOpacity="0" /></linearGradient>
          <linearGradient id="bd-wl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="880" y2="0" spreadMethod="reflect"><stop offset="0" stopColor="#2F7BFF" /><stop offset="1" stopColor="#5CD3FF" /></linearGradient>
          <filter id="bd-wb" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <path d={`${d}L${440 * 8 + 40},1400L-40,1400Z`} fill="url(#bd-wg)" />
        <path d={d} fill="none" stroke="url(#bd-wl)" strokeOpacity=".8" strokeWidth="7" filter="url(#bd-wb)" />
        <path d={d} fill="none" stroke="url(#bd-wl)" strokeOpacity=".95" strokeWidth="2" />
        {Array.from({ length: 16 }, (_, i) => 110 + i * 220).map(x => (
          <g key={x}><circle cx={x} cy={waveY(x)} r="9" fill="#5CD3FF" opacity=".25" /><circle cx={x} cy={waveY(x)} r="3.6" fill="#fff" /></g>
        ))}
      </svg>
      {/* vignette and scene darkness */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)' }} />
      {dark > 0 && <div style={{ position: 'absolute', inset: 0, background: '#010204', opacity: dark }} />}
    </div>
  );
};
