/* Scene 2 — Meet Tragram: the ribbon logo draws itself (the app's splash animation), the wordmark rises,
   then Telegram → Tragram → MT4/MT5 shows what it does while the voice explains it. */
import React from 'react';
import { LogoSymbol, Wordmark, WM } from '../components/Logo';
import { Subline } from '../components/Type';
import { Flow } from '../components/Flow';
import { FONT } from '../lib/fonts';
import { C } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, prog, ramp } from '../lib/time';

export const S2Meet: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, pick } = useLayout();
  const { ar, L, ls, dir } = useLang();
  const lt = t - t0;                                   // splash time
  const push = 1 + 0.045 * E.glide(prog(t, t0, t1));
  const exit = E.in(prog(t, t1 - 0.32, t1 + 0.1));
  const symW = pick(400, 300);
  const cy = pick(640, 300);                            // symbol centre once it has glided up
  const glide = ramp(t, t0 + 1.15, t0 + 2.25, pick(150, 120), 0, E.glide);
  const wmW = pick(470, 360), meetSize = (WM.cap * (wmW / WM.w)) / 0.72;
  const lineY = pick(930, 555);
  const meetK = E.out(prog(t, t0 + 0.45, t0 + 1.2));
  const lineK = E.out(prog(t, t0 + 0.8, t0 + 1.5));
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${push + exit * 0.25})`, opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 16}px)` : undefined }}>
      <div style={{ position: 'absolute', left: W / 2 - symW / 2, top: cy + glide - (symW * 648 / 844) / 2, transform: `scale(${1 + 0.012 * (1 - E.glide(prog(t, t0 + 1.15, t0 + 2.25)))})` }}>
        <LogoSymbol id="meet" t={lt} width={symW} glow={0.55} />
      </div>
      {/* "Meet Tragram": the word in Aeonik (Arabic: SF Arabic, to the right of the name), the name as the wordmark */}
      <div dir={dir} style={{ position: 'absolute', top: lineY + glide * 0.6, left: 0, width: W, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: meetSize * 0.32, opacity: lineK }}>
        <span style={{ font: `${ar ? 500 : 400} ${meetSize * (ar ? 0.92 : 1)}px/1 ${FONT}`, letterSpacing: ls('-0.03em'), color: C.copy, opacity: meetK, transform: `translateY(${(1 - meetK) * 30}px)`, filter: meetK < 1 ? `blur(${(1 - meetK) * 8}px)` : undefined, marginBottom: meetSize * (ar ? 0.06 : 0.005) }}>{L('Meet', 'تعرّف على')}</span>
        <div style={{ marginBottom: -wmW * (53 / WM.w) }}><Wordmark t={t - (t0 + 0.8)} width={wmW} /></div>
      </div>
      <Subline text={L('Telegram signals. Smarter execution.', 'إشارات تيليجرام. تنفيذ أذكى.')} t={t} tIn={t0 + 1.9} size={pick(46, 36)} x={W / 2} y={pick(1080, 680)} width={pick(980, 1200)} color={C.copy} />
      <Flow t={t} x={W / 2} y={pick(1360, 870)} gap={pick(300, 260)} size={pick(112, 92)}
        appear={[t0 + 2.4, t0 + 2.7, t0 + 3.0]} pulses={[[0, t0 + 3.35, t0 + 3.95], [1, t0 + 4.3, t0 + 4.9]]} lit={[t0 + 3.3, t0 + 3.95, t0 + 4.9]} />
    </div>
  );
};
