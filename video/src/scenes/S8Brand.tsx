/* Scene 8 — the brand: the ribbon logo draws again (faster), the wordmark rises with the voice's "Tragram.",
   then "Connect. Automate. Trade your way.", Telegram → MT4 / MT5, and the download call to action. */
import React from 'react';
import { LogoSymbol, Wordmark } from '../components/Logo';
import { AppIcon, Ic, TelegramIcon } from '../components/Icons';
import { FONT } from '../lib/fonts';
import { C } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, clamp, prog } from '../lib/time';

const Word: React.FC<{ t: number; at: number; children: React.ReactNode; color?: string; glow?: boolean }> = ({ t, at, children, color = '#fff', glow }) => {
  const k = E.out(prog(t, at, at + 0.7));
  return (
    <span style={{ display: 'inline-block', opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 40}%)`, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined, color,
      textShadow: glow ? '0 0 30px rgba(26,105,241,.55)' : undefined }}>{children}</span>
  );
};

export const S8Brand: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0 }) => {
  const { W, pick } = useLayout();
  const { ar, L, ls, dir, vo: VO } = useLang();
  const lt = t - t0;
  const symW = pick(330, 250), wmW = pick(500, 380);
  const symY = pick(470, 150), wmY = pick(760, 420);
  const tagSize = pick(64, 56), tagY = pick(905, 545);
  const flowK = E.out(prog(t, VO.s8d + 0.55, VO.s8d + 1.2));
  const cta = E.out(prog(t, VO.s8d + 0.95, VO.s8d + 1.6)), store = E.out(prog(t, VO.s8d + 1.25, VO.s8d + 1.9));
  const settle = 1 + 0.03 * (1 - E.glide(prog(t, t0, t0 + 3)));
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${settle})` }}>
      <div style={{ position: 'absolute', left: W / 2 - symW / 2, top: symY }}>
        <LogoSymbol id="brand" t={lt} width={symW} speed={1.3} glow={0.7} sweepAt={1.9} />
      </div>
      <div style={{ position: 'absolute', left: W / 2 - wmW / 2, top: wmY }}>
        <Wordmark t={t - (VO.s8a - 0.12)} width={wmW} stagger={0.055} />
      </div>
      <div dir={dir} style={{ position: 'absolute', top: tagY, left: 0, width: W, textAlign: 'center', font: `${ar ? 800 : 700} ${tagSize}px/${ar ? 1.35 : 1.12} ${FONT}`, letterSpacing: ls('-0.035em'), color: '#fff' }}>
        <div><Word t={t} at={VO.s8b - 0.05}>{L('Connect.', 'اربط.')}</Word>&nbsp;<Word t={t} at={VO.s8c - 0.05}>{L('Automate.', 'أتمِت.')}</Word></div>
        <div><Word t={t} at={VO.s8d - 0.05} color={C.accent} glow>{L('Trade your way.', 'تداول بطريقتك.')}</Word></div>
      </div>
      {/* Telegram → MT4 / MT5 */}
      <div dir={dir} style={{ position: 'absolute', top: pick(1095, 715), left: 0, width: W, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: pick(18, 14),
        font: `700 ${pick(34, 28)}px/${ar ? 1.3 : 1} ${FONT}`, color: C.copy, opacity: flowK, transform: `translateY(${(1 - flowK) * 20}px)` }}>
        <TelegramIcon size={pick(44, 36)} /> {L('Telegram', 'تيليجرام')}
        <svg width={pick(40, 32)} height="20" viewBox="0 0 40 20" style={{ margin: '0 4px', transform: ar ? 'scaleX(-1)' : undefined }}><path d="M2 10h33M28 3l7 7-7 7" fill="none" stroke="#8DB6FF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={{ color: '#CFE0FF', display: 'flex' }}><Ic name="server" size={pick(36, 30)} /></span> MT4 / MT5
      </div>
      {/* call to action */}
      <div style={{ position: 'absolute', top: pick(1210, 800), left: 0, width: W, display: 'flex', justifyContent: 'center', opacity: cta, transform: `translateY(${(1 - cta) * 30}px) scale(${0.94 + 0.06 * cta})` }}>
        <div dir={dir} style={{ display: 'flex', alignItems: 'center', gap: pick(18, 14), paddingBlock: pick(16, 12), paddingInlineStart: pick(16, 12), paddingInlineEnd: pick(40, 32), borderRadius: 100,
          background: 'linear-gradient(160deg, #3D84FF 0%, #1A69F1 55%, #1450C8 100%)', boxShadow: '0 20px 50px -14px rgba(26,105,241,.8), inset 0 1px 0 rgba(255,255,255,.25)' }}>
          <AppIcon size={pick(64, 52)} />
          <span style={{ font: `700 ${pick(40, 32)}px/${ar ? 1.25 : 1} ${FONT}`, color: '#fff', letterSpacing: ls('-0.02em') }}>{L('Download Tragram', 'حمّل Tragram')}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: pick(1335, 905), left: 0, width: W, textAlign: 'center', font: `400 ${pick(28, 24)}px/1 ${FONT}`, color: C.copy, letterSpacing: '.01em', opacity: clamp(store) }}>
        App Store&nbsp;&nbsp;·&nbsp;&nbsp;Google Play
      </div>
    </div>
  );
};
