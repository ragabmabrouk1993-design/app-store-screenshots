/* Telegram → Tragram → MT4/MT5: the product in one line. Nodes pop in, a light pulse runs along each link,
   and a node lights up when the pulse reaches it. Arabic reads it right to left: Telegram on the right. */
import React from 'react';
import { FONT } from '../lib/fonts';
import { C } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, clamp, lerp, prog } from '../lib/time';
import { AppIcon, Ic, MTTile, TelegramIcon } from './Icons';

export type FlowProps = {
  t: number;
  x: number; y: number;      // centre of the row
  gap: number;               // centre-to-centre distance between nodes
  size: number;              // node icon size
  appear: [number, number, number];   // when each node pops in
  pulses: Array<[number, number, number]>;   // [link index 0|1, start, end]
  lit?: [number, number, number];     // when each node lights up (default: never)
  out?: number;              // when the row leaves
  labels?: boolean;
};

const NODES = [
  { label: ['Telegram', 'تيليجرام'], icon: (s: number) => <TelegramIcon size={s} /> },
  { label: ['Tragram', 'Tragram'], icon: (s: number) => <AppIcon size={s} /> },
  { label: ['MT4 / MT5', 'MT4 / MT5'], icon: (s: number) => <MTTile size={s} /> },
];

export const Flow: React.FC<FlowProps> = ({ t, x: x0, y, gap, size, appear, pulses, lit = [1e9, 1e9, 1e9], out = 1e9, labels = true }) => {
  const { X } = useLayout(), { ar, ls } = useLang();
  const ko = E.inOut(prog(t, out, out + 0.5));
  if (t < appear[0] - 0.1 || ko >= 1) return null;
  const x = X(x0), d = ar ? -1 : 1;           // d: the direction the flow runs on screen
  const xs = [x - d * gap, x, x + d * gap];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ko, zIndex: 40, pointerEvents: 'none' }}>
      {/* links */}
      {[0, 1].map(li => {
        const k = E.out(prog(t, appear[li + 1] - 0.15, appear[li + 1] + 0.45));
        // the link grows from node li towards node li + 1 (leftwards in Arabic: the box is mirrored with scaleX)
        const a = Math.min(xs[li], xs[li + 1]) + size * 0.62, b = Math.max(xs[li], xs[li + 1]) - size * 0.62;
        const x0 = ar ? b : a, x1 = x0 + (b - a), w = (x1 - x0) * k;
        const ps = pulses.filter(p => p[0] === li);
        return (
          <div key={li} style={{ position: 'absolute', left: x0, top: y - 1.5, width: w, height: 3, transform: ar ? 'scaleX(-1)' : undefined, transformOrigin: '0 50%' }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 2, background: 'repeating-linear-gradient(90deg, rgba(140,180,255,.55) 0 8px, transparent 8px 16px)', backgroundPosition: `${-t * 40}px 0` }} />
            {ps.map(([, a, b], i) => {
              const kp = prog(t, a, b);
              if (kp <= 0 || kp >= 1) return null;
              const px = E.inOut(kp) * (x1 - x0);
              return (
                <div key={i} style={{ position: 'absolute', left: px - 60, top: -5, width: 120, height: 13, borderRadius: 7, opacity: bell(kp) * 0.9 + 0.1,
                  background: 'radial-gradient(closest-side, #EAF6FF 0%, #5CD3FF 35%, rgba(26,105,241,0) 100%)', filter: 'blur(1px)' }} />
              );
            })}
            {/* chevron in the middle of the link */}
            <svg width="22" height="22" viewBox="0 0 22 22" style={{ position: 'absolute', left: (x1 - x0) / 2 - 11, top: -9.5, opacity: k }}>
              <path d="M8 4l7 7-7 7" fill="none" stroke="#8DB6FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        );
      })}
      {/* nodes */}
      {NODES.map((n, i) => {
        const k = E.back(prog(t, appear[i], appear[i] + 0.6));
        const kl = prog(t, lit[i], lit[i] + 0.5), flash = bell(prog(t, lit[i], lit[i] + 0.7));
        if (k <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - size / 2, top: y - size / 2, width: size, transform: `scale(${lerp(0.4, 1, clamp(k, 0, 1.2))})`, opacity: clamp(k * 1.5) }}>
            <div style={{
              position: 'absolute', inset: -size * 0.16, borderRadius: size * 0.36,
              background: 'linear-gradient(180deg, rgba(28,36,54,.92), rgba(14,20,32,.92))',
              boxShadow: `inset 0 0 0 1px rgba(110,160,255,${0.28 + 0.5 * kl}), 0 20px 40px -14px rgba(0,0,0,.8), 0 0 ${40 + 50 * flash}px rgba(26,105,241,${0.25 + 0.45 * flash})`,
            }} />
            <div style={{ position: 'relative' }}>{n.icon(size)}</div>
            {labels && <div style={{ position: 'absolute', top: size * 1.32, left: -size, width: size * 3, textAlign: 'center', font: `700 ${size * 0.27}px/${ar ? 1.3 : 1} ${FONT}`, color: '#fff', letterSpacing: ls('-0.01em') }}>{n.label[ar ? 1 : 0]}</div>}
            {kl > 0 && (
              <div style={{ position: 'absolute', right: -size * 0.28, top: -size * 0.28, transform: `scale(${E.back(kl)})`, color: C.green, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.6))' }}>
                <Ic name="checkC" size={size * 0.36} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
