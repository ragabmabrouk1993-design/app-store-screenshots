/* Kinetic headline in the screenshots' type: Aeonik Bold, tight tracking, white with the key word in brand blue
   and a soft glow (dark.css .hl / .hl em). Words rise through a line mask and come into focus, one after another.
   Arabic (ar.css .hl): SF Arabic Heavy, taller lines, no tracking or stroke, right to left and mirrored. */
import React from 'react';
import { FONT } from '../lib/fonts';
import { C } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, prog } from '../lib/time';

type Word = { w: string; em: boolean };
// "Connect your *Telegram*" or "*MT4 & MT5*" → emphasis; "\n" breaks lines
const parse = (s: string): Word[][] => s.split('\n').map(line => {
  let on = false;
  return line.split(' ').filter(Boolean).map(w => {
    if (w.startsWith('*')) on = true;
    const em = on;
    if (/\*[.,!?]?$/.test(w)) on = false;
    return { w: w.replace(/\*/g, ''), em };
  });
});

export type HeadlineProps = {
  text: string;
  t: number; tIn: number; tOut?: number;
  size: number;
  x: number; y: number;              // anchor: top of the block; x is the centre (align center) or the left edge
  align?: 'center' | 'left';         // Arabic mirrors both: 'left' becomes the right edge at W - x
  width?: number;
  stagger?: number;
  color?: string;
  emColor?: string;
  weight?: number;
};

/** where a text block goes: centred on x, or from the left edge x (English) / to the right edge W - x (Arabic) */
const useAnchor = (x: number, width: number, align: 'center' | 'left') => {
  const { X, ar } = useLayout();
  const cx = X(x);
  if (align === 'center') return { left: cx - width / 2, textAlign: 'center' as const };
  return ar ? { left: cx - width, textAlign: 'right' as const } : { left: cx, textAlign: 'left' as const };
};

export const Headline: React.FC<HeadlineProps> = ({ text, t, tIn, tOut = 1e9, size, x, y, align = 'center', width = 1000, stagger = 0.07, color = '#fff', emColor = C.accent, weight }) => {
  const { ar, dir } = useLang();
  const anchor = useAnchor(x, width, align);
  const lines = parse(text);
  let i = 0;
  if (t < tIn - 0.05 || t > tOut + 0.9) return null;
  // Arabic needs room above and below the line for dots and marks
  const pad = ar ? ['0.2em', '0.26em'] : ['0.14em', '0.16em'];
  return (
    <div dir={dir} style={{
      position: 'absolute', top: y, width, ...anchor,
      font: `${weight ?? (ar ? 800 : 700)} ${size}px/${ar ? 1.18 : 0.98} ${FONT}`, letterSpacing: ar ? 0 : '-0.035em', color, zIndex: 50,
    }}>
      {lines.map((line, li) => (
        <div key={li} style={{ overflow: 'hidden', padding: `${pad[0]} 0.06em ${pad[1]}`, margin: `-${pad[0]} -0.06em -${pad[1]}` }}>
          {line.map((wd, wi) => {
            const k = E.out(prog(t, tIn + i * stagger, tIn + i * stagger + 0.85));
            const ko = E.inOut(prog(t, tOut + i * 0.035, tOut + i * 0.035 + 0.5));
            i++;
            const ty = (1 - k) * 105 - ko * 60, blur = (1 - k) * 12 + ko * 10;
            return (
              <span key={wi} style={{
                display: 'inline-block', marginInlineEnd: wi < line.length - 1 ? (ar ? '0.22em' : '0.24em') : 0,
                transform: `translateY(${ty}%)`, opacity: Math.min(k * 1.3, 1) * (1 - ko), filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
                color: wd.em ? emColor : undefined,
                WebkitTextStroke: ar ? undefined : `${size * 0.012}px ${wd.em ? emColor : color}`,
                textShadow: wd.em ? `0 0 ${size * 0.45}px rgba(26,105,241,.55)` : undefined,
              }}>{wd.w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** secondary line: fades up, in the subtitle color */
export const Subline: React.FC<{ text: string; t: number; tIn: number; tOut?: number; size: number; x: number; y: number; align?: 'center' | 'left'; width?: number; color?: string; weight?: number }> =
  ({ text, t, tIn, tOut = 1e9, size, x, y, align = 'center', width = 1000, color = C.copy, weight = 400 }) => {
    const { ar, dir } = useLang();
    const anchor = useAnchor(x, width, align);
    const k = E.out(prog(t, tIn, tIn + 0.9)), ko = E.inOut(prog(t, tOut, tOut + 0.45));
    if (k <= 0 || ko >= 1) return null;
    return (
      <div dir={dir} style={{
        position: 'absolute', top: y, width, ...anchor,
        font: `${weight} ${size}px/${ar ? 1.45 : 1.3} ${FONT}`, letterSpacing: ar ? 0 : '-0.005em', color, zIndex: 50,
        opacity: k * (1 - ko), transform: `translateY(${(1 - k) * size * 0.6 - ko * size * 0.4}px)`, filter: (1 - k) * 6 + ko * 6 > 0.05 ? `blur(${(1 - k) * 6 + ko * 6}px)` : undefined,
      }}>{text}</div>
    );
  };
