/* Scene 3 — Connect Telegram: the number types into the screenshots' enlarged input card, Connect is tapped,
   Telegram links to Tragram, then the channels are picked and switched on. */
import React from 'react';
import { Phone } from '../components/Phone';
import { AppScreen, UICard, css, nth, text, useSnap } from '../components/UI';
import { Headline } from '../components/Type';
import { Float } from '../components/Float';
import { Tap } from '../components/Tap';
import { AppIcon, Ic, TelegramIcon } from '../components/Icons';
import { FONT } from '../lib/fonts';
import { C, cardShadow } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, lerp, prog, wobble } from '../lib/time';
import { caret, keyIndex, life, typing } from '../lib/choreo';

const NUMBER = '7700 900123';

/** Telegram ⟶ Tragram, then "Telegram connected" (right to left in Arabic) */
export const LinkCard: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const { ar, L, dir } = useLang();
  const kp = prog(t, t0 + 0.2, t0 + 0.75), ok = E.back(prog(t, t0 + 0.75, t0 + 1.15));
  const along = ar ? 1 - E.inOut(kp) : E.inOut(kp);
  return (
    <div dir={dir} style={{ width: 360, padding: '26px 26px 22px', borderRadius: 28, background: C.card, border: `1px solid ${C.cardEdge}`, boxShadow: cardShadow, fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <TelegramIcon size={64} />
        <div style={{ position: 'relative', flex: 1, height: 4, margin: '0 16px', borderRadius: 2, background: 'repeating-linear-gradient(90deg, rgba(140,180,255,.5) 0 7px, transparent 7px 14px)' }}>
          {kp > 0 && kp < 1 && <div style={{ position: 'absolute', left: `${along * 100}%`, top: -6, width: 70, height: 16, marginLeft: -35, borderRadius: 8, opacity: bell(kp),
            background: 'radial-gradient(closest-side, #EAF6FF 0%, #5CD3FF 40%, rgba(26,105,241,0) 100%)' }} />}
        </div>
        <AppIcon size={64} style={{ boxShadow: `0 0 0 1px rgba(255,255,255,.12), 0 0 ${30 * ok}px rgba(26,105,241,${0.6 * ok})` }} />
      </div>
      <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 10, font: `700 21px/1.2 ${FONT}`, color: '#EEE' }}>
        <span style={{ color: C.green, transform: `scale(${Math.max(0, ok)})`, display: 'block' }}><Ic name="checkC" size={22} /></span>
        <span style={{ opacity: Math.min(1, ok * 1.5) }}>{L('Telegram connected', 'تم ربط تيليجرام')}</span>
      </div>
      <div style={{ marginTop: 6, font: `400 15px/${ar ? 1.5 : 1.3} ${FONT}`, color: C.sub, opacity: Math.min(1, ok * 1.5) }}>{L('Your channels are ready to pick.', 'قنواتك جاهزة للاختيار.')}</div>
    </div>
  );
};

export const S3Telegram: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, pick } = useLayout();
  const { L, flow } = useLang();
  const { cardSize } = useSnap();
  const T = (s: number) => t0 + s;            // scene-relative times
  // phone: swings up into place, drifts, then turns edge-on to hand over to the MT screen
  const enter = E.out(prog(t, T(0), T(0.85)));
  const flip = E.in(prog(t, t1 - 0.36, t1));
  const sc = pick(1.42, 0.9);
  const px = pick(W / 2, W * 0.67), py = pick(1255, H * 0.57) + (1 - enter) * pick(700, 500);
  const ry = lerp(26, -7, enter) + wobble(t, 4, 0.5) * 1.5 + 90 * flip;
  const rx = lerp(14, 5, enter), rz = lerp(7, -2.5, enter);
  const P = { x: px, y: py, scale: sc };
  const at = (sx: number, sy: number) => ({ x: P.x + (sx - 220) * sc, y: P.y + (sy - 478) * sc });

  // typing, then Connect
  const typed = typing(t, T(0.85), NUMBER, 0.078);
  const key = keyIndex(typed.pressed);
  const tapConnect = T(1.75);
  const pressBtn = 1 - 0.05 * bell(prog(t, tapConnect - 0.12, tapConnect + 0.22));
  // screen push: Connect Telegram → Connected Channels
  const push = E.inOut(prog(t, T(2.7), T(3.1)));
  // picker card choreography
  const pick1 = life(t, T(2.85), T(3.95), 0.6, 0.35);
  const tick = prog(t, T(3.3), T(3.32)) >= 1, tick2 = prog(t, T(3.5), T(3.52)) >= 1;
  const tapSelect = T(3.8);
  const sw = [T(4.05), T(4.2), T(4.35)].map(s => E.inOut(prog(t, s, s + 0.22)));

  const zin = life(t, T(0.55), T(1.65), 0.55, 0.35);
  const zinSize = cardSize('zinTelegram');
  const zinFrom = at(220, 262), zinTo = { x: px, y: at(220, 262).y + pick(-40, -30) };
  const link = life(t, T(1.95), T(2.75), 0.55, 0.35);
  const pk = cardSize('picker');

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Headline text={L('Connect your\n*Telegram*', 'اربط حساب\n*تيليجرام*')} t={t} tIn={T(0.35)} tOut={t1 - 0.45} size={pick(100, 92)}
        x={pick(W / 2, 140)} y={pick(240, 340)} align={pick('center', 'left')} width={pick(960, 760)} />
      <Phone x={P.x} y={P.y} scale={sc} rx={rx} ry={ry} rz={rz} opacity={Math.min(1, enter * 2)}
        over={<>
          <Tap t={t} at={tapConnect} x={220} y={590} />
          {push > 0.5 && <><Tap t={t} at={T(4.05)} x={389} y={161} /><Tap t={t} at={T(4.2)} x={389} y={246} /><Tap t={t} at={T(4.35)} x={389} y={331} /></>}
        </>}>
        <AppScreen name="connectTelegram" style={{ transform: `translateX(${-30 * push * flow}%)`, filter: push > 0 ? `brightness(${1 - 0.5 * push})` : undefined }} edit={root => {
          text(root, '.phrow .fld span', typed.text);
          css(root, '.phrow .fld .caret', { opacity: String(typed.done ? caret(t) : 1) });
          root.querySelectorAll<HTMLElement>('.kb .keys span').forEach((el, i) => { el.style.background = i === key ? '#6E7076' : ''; });
          css(root, '.cbtn', { transform: `scale(${pressBtn})` });
        }} />
        {push > 0 && (
          <AppScreen name="channels" style={{ transform: `translateX(${(1 - push) * 100 * flow}%)`, boxShadow: `${-20 * flow}px 0 40px rgba(0,0,0,.5)` }} edit={root => {
            root.querySelectorAll<HTMLElement>('.ch').forEach((el, i) => {
              const k = E.out(prog(t, T(2.95) + i * 0.07, T(3.45) + i * 0.07));
              el.style.opacity = String(k); el.style.transform = `translateY(${(1 - k) * 30}px)`;
              const s = el.querySelector<HTMLElement>('.switch');
              if (s) s.style.setProperty('--k', String(i < 3 ? sw[i] : 0));
            });
          }} />
        )}
      </Phone>
      {/* enlarged number field (alt-02's input card), lifting out of the phone */}
      {zin.on && (
        <Float x={lerp(zinFrom.x, zinTo.x, zin.k)} y={lerp(zinFrom.y, zinTo.y, zin.k) - zin.ko * 40} w={zinSize.w} h={zinSize.h}
          scale={lerp(sc * 0.98, sc * 1.32, zin.kb) * (1 - 0.2 * zin.ko)} opacity={Math.min(1, zin.k * 2) * (1 - zin.ko)} rot={lerp(rz, -1.5, zin.k)} blur={zin.ko * 6}>
          <UICard name="zinTelegram" edit={root => {
            text(root, '.zfld span', typed.text);
            css(root, '.zcaret', { opacity: String(typed.done ? caret(t) : 1) });
          }} />
        </Float>
      )}
      {/* Telegram ⟶ Tragram */}
      {link.on && (
        <Float x={px} y={pick(820, H * 0.5)} w={360} h={200} scale={pick(1.75, 1.15) * lerp(0.85, 1, link.kb)} opacity={Math.min(1, link.k * 2) * (1 - link.ko)}
          blur={(1 - link.k) * 8 + link.ko * 8} ry={-6 + 10 * link.ko}>
          <LinkCard t={t} t0={T(1.95)} />
        </Float>
      )}
      {/* channel picker (alt-03's card) */}
      {pick1.on && (
        <Float x={pick(W * 0.43, W * 0.47)} y={pick(980, H * 0.58)} w={pk.w} h={pk.h} scale={pick(2.25, 1.5) * lerp(0.82, 1, pick1.kb) * (1 - 0.15 * pick1.ko)}
          rot={lerp(8, 3, pick1.k)} opacity={Math.min(1, pick1.k * 2) * (1 - pick1.ko)} blur={pick1.ko * 6} ry={8 * (1 - pick1.k)}>
          <UICard name="picker" edit={root => {
            root.querySelectorAll<HTMLElement>('.prow').forEach((el, i) => {
              const k = E.out(prog(t, T(3.0) + i * 0.09, T(3.4) + i * 0.09));
              el.style.opacity = String(k); el.style.transform = `translateX(${(1 - k) * 24 * flow}px)`;
              const on = (i === 1 && tick) || (i === 2 && tick2);
              el.classList.toggle('sel', on);
              el.querySelector('.cb use')?.setAttribute('href', on ? '#i-checkbox' : '#i-uncheckbox');
            });
            const go = nth(root, '.go', 0);
            if (go) go.style.transform = `scale(${1 - 0.06 * bell(prog(t, tapSelect - 0.1, tapSelect + 0.2))})`;
          }} />
          <div style={{ position: 'absolute', inset: 0 }}>
            <Tap t={t} at={T(3.3)} x={250} y={113} w={pk.w} /><Tap t={t} at={T(3.5)} x={250} y={161} w={pk.w} /><Tap t={t} at={tapSelect} x={139} y={pk.h - 34} w={pk.w} />
          </div>
        </Float>
      )}
    </div>
  );
};
