/* Scene 1 — the problem: a phone lies face up in the dark at 3:12 a.m. while signals keep arriving.
   "Trading signals don't wait." / "Neither should your execution." */
import React from 'react';
import { Phone, PHONE } from '../components/Phone';
import { LockScreen, Signal } from '../components/LockScreen';
import { Headline } from '../components/Type';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, kf, prog } from '../lib/time';

export const SIGNALS: Signal[] = [
  { at: 0.35, channel: 'Aurum Gold Signals', body: <>🟢 BUY XAUUSD 4412.50<br />SL 4398.00 · TP 4418.00</> },
  { at: 1.3, channel: 'Northline FX', body: <>🔴 SELL EURUSD 1.17420<br />SL 1.17600 · TP 1.17300</> },
  { at: 2.15, channel: 'Pipwave Trading', body: <>🟢 BUY GBPUSD 1.34820<br />SL 1.34500 · TP 1.35300</> },
];

export const S1Problem: React.FC<{ t: number }> = ({ t }) => {
  const { W, H, pick, X, S } = useLayout();
  const { L } = useLang();
  // the camera drifts down towards the phone, then rushes in as the scene ends
  const push = kf(t, [[0, 0], [3.9, 1, E.inOut], [4.5, 2.4, E.in]]);
  const base = pick(1.5, 0.92);
  const scale = base * (1 + 0.07 * Math.min(push, 1) + 0.9 * Math.max(0, push - 1));
  const rx = pick(30, 34) - 7 * Math.min(push, 1) - 6 * Math.max(0, push - 1);
  const rz = pick(-13, -18) + 3 * Math.min(push, 1);
  // a short buzz each time a signal lands
  const buzz = SIGNALS.reduce((a, s) => a + bell(prog(t, s.at, s.at + 0.3)) * Math.sin(t * 190), 0);
  const wake = E.out(prog(t, 0.3, 0.6));
  const exit = E.in(prog(t, 3.95, 4.5));
  const px = pick(W / 2, W * 0.66), py = pick(H * 0.67, H * 0.56);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 14}px)` : undefined }}>
      {/* the screen's light on the surface it lies on */}
      <div style={{
        position: 'absolute', left: X(px) - PHONE.w * scale, top: py - PHONE.h * scale * 0.55, width: PHONE.w * scale * 2, height: PHONE.h * scale * 1.1,
        borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(60,130,255,.30), rgba(26,105,241,.08) 55%, rgba(26,105,241,0))',
        opacity: 0.25 + 0.75 * wake, transform: `rotate(${S(rz)}deg) scaleY(${0.55})`,
      }} />
      <Phone x={px + buzz * 1.6} y={py} scale={scale} rx={rx} rz={rz + buzz * 0.25} persp={2200} glow={0.35 + 0.5 * wake} screenDim={1 - wake * 0.97}>
        <LockScreen t={t} signals={SIGNALS} />
      </Phone>
      <Headline text={L("Trading signals\ndon't wait.", 'إشارات التداول\nلا تنتظر.')} t={t} tIn={0.55} tOut={2.1} size={pick(104, 96)} x={pick(W / 2, 140)} y={pick(300, 330)} align={pick('center', 'left')} width={pick(960, 900)} />
      <Headline text={L('Neither should\nyour *execution.*', 'ولا ينبغي أن\nينتظر *تنفيذك.*')} t={t} tIn={2.3} tOut={4.05} size={pick(104, 96)} x={pick(W / 2, 140)} y={pick(300, 330)} align={pick('center', 'left')} width={pick(960, 900)} />
    </div>
  );
};
