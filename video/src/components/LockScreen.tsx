/* An iOS lock screen at 3:12 a.m. with Telegram signal notifications stacking up. This is system UI (not Tragram's),
   drawn with the screenshots' notification style (.notif in base.css / dark.css). 440 x 956 pt.
   In Arabic the system UI is right to left; the signals themselves stay as posted, in English. */
import React from 'react';
import { SF } from '../lib/fonts';
import { useLang } from '../lib/lang';
import { E, clamp, prog } from '../lib/time';
import { useSnap } from './UI';
import { TelegramIcon } from './Icons';

export type Signal = { at: number; channel: string; body: React.ReactNode };

export const TgNotif: React.FC<{ s: Signal; width: number; style?: React.CSSProperties }> = ({ s, width, style }) => {
  const { ar, L } = useLang();
  return (
    <div className={`tv-card canvas light dark alt${ar ? ' tv-ar' : ''}`} dir={ar ? 'rtl' : undefined} style={{ position: 'absolute', width, ...style }}>
      <div className="notif" style={{ width }}>
        <div className="ai" style={{ background: 'none', boxShadow: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><TelegramIcon size={40} /></div>
        <div className="nt">
          <div className="h"><b><bdi dir="ltr">{s.channel}</bdi></b><span>{L('now', 'الآن')}</span></div>
          <div className="bd"><bdi dir="ltr">{s.body}</bdi></div>
        </div>
      </div>
    </div>
  );
};

export const LockScreen: React.FC<{ t: number; signals: Signal[] }> = ({ t, signals }) => {
  const { L } = useLang();
  // the status bar markup the screens use (kit.js), without the time (the lock screen shows the big clock instead)
  const SB = (useSnap().snap.screens.home.match(/<div class="sb">[\s\S]*?<\/svg><\/div>/) || [''])[0];
  const shown = signals.filter(s => t >= s.at - 0.05);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: SF }}>
      {/* wallpaper: deep navy with a low blue light */}
      <div style={{ position: 'absolute', inset: 0, background: [
        'radial-gradient(90% 45% at 50% 100%, rgba(26,105,241,.55) 0%, rgba(26,105,241,0) 100%)',
        'radial-gradient(70% 35% at 15% 30%, rgba(45,200,255,.18) 0%, rgba(45,200,255,0) 100%)',
        'linear-gradient(180deg, #050A16 0%, #081633 55%, #0B2150 100%)'].join(',') }} />
      <div className="tv-sb" style={{ position: 'absolute', inset: 0 }} dangerouslySetInnerHTML={{ __html: SB.replace(/<span class="time"[^>]*>[^<]*<\/span>/, '') }} />
      <div style={{ position: 'absolute', top: 92, width: '100%', textAlign: 'center', color: 'rgba(255,255,255,.86)', font: `600 21px/1 ${SF}` }}>{L('Tuesday 6 October', 'الثلاثاء 6 أكتوبر')}</div>
      <div style={{ position: 'absolute', top: 112, width: '100%', textAlign: 'center', color: 'rgba(235,242,255,.94)', font: `700 112px/1.05 "SF Pro Display", ${SF}`, letterSpacing: '-3px' }}>3:12</div>
      {/* notifications: the newest slides in on top and pushes the others down */}
      {shown.map((s, i) => {
        const above = shown.length - 1 - i;                       // how many arrived after this one
        const k = E.out(prog(t, s.at, s.at + 0.55));
        let y = 0;
        for (let j = i + 1; j < shown.length; j++) y += 104 * E.out(prog(t, shown[j].at, shown[j].at + 0.55));
        return (
          <TgNotif key={i} s={s} width={404} style={{
            left: 18, top: 300 + y, opacity: clamp(k * 1.4) * (1 - above * 0.12), zIndex: 10 + i,
            transform: `translateY(${(1 - k) * -46}px) scale(${0.94 + 0.06 * k})`, transformOrigin: '50% 0',
          }} />
        );
      })}
      {/* flashlight and camera, home indicator */}
      {[56, 384].map(x => (
        <div key={x} style={{ position: 'absolute', left: x - 25, top: 846, width: 50, height: 50, borderRadius: 25, background: 'rgba(255,255,255,.14)', backdropFilter: 'blur(10px)' }} />
      ))}
      <div style={{ position: 'absolute', left: 145, bottom: 8, width: 150, height: 5, borderRadius: 3, background: 'rgba(255,255,255,.88)' }} />
    </div>
  );
};
