/* Scene 4 — Connect MT4 & MT5: the phone turns to the Connect MT4/MT5 sheet; the server is confirmed and the account
   number typed in the screenshots' input card; the camera closes in on the MT5 / MT4 platform chips; then
   Telegram → Tragram → MT4/MT5 lights up end to end. */
import React from 'react';
import { Phone } from '../components/Phone';
import { AppScreen, UICard, css, setText, useSnap } from '../components/UI';
import { Headline } from '../components/Type';
import { Float } from '../components/Float';
import { Tap } from '../components/Tap';
import { Flow } from '../components/Flow';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, kf, lerp, prog, wobble } from '../lib/time';
import { caret, keyIndex, life, typing } from '../lib/choreo';

export const S4MT: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, pick } = useLayout();
  const { L } = useLang();
  const { cardSize, rect } = useSnap();
  const T = (s: number) => t0 + s;
  // the MT5 / MT4 platform chips (their centres; Arabic's longer "Platform:" label moves them)
  const pc = [0, 1].map(i => { const r = rect('connectMT', '.plat .pc', i); return { x: r[0] + r[2] / 2, y: r[1] + r[3] / 2 }; });
  const turn = E.out(prog(t, T(0), T(0.5)));
  const exit = E.in(prog(t, t1 - 0.3, t1 + 0.05));
  const sc = pick(1.42, 0.9);
  // camera: normal → close on the platform chips → back
  const zoom = kf(t, [[T(2.1), 0], [T(2.6), 1, E.inOut], [T(3.5), 1], [T(3.9), 0, E.inOut]]);
  const s2 = sc * pick(2.05, 1.75);
  const chip = { x: (pc[0].x + pc[1].x) / 2 + 5, y: 269 };
  const base = { x: pick(W / 2, W * 0.67), y: pick(1255, H * 0.57) };
  const zoomTo = { x: pick(W / 2, W * 0.6) - (chip.x - 220) * s2, y: pick(980, H * 0.55) - (chip.y - 478) * s2 };
  const s = lerp(sc, s2, zoom) * (1 + exit * 0.6);
  const px = lerp(base.x, zoomTo.x, zoom), py = lerp(base.y, zoomTo.y, zoom) - exit * 200;
  const ry = (lerp(-90, -6, turn) + wobble(t, 7, 0.5) * 1.5) * (1 - zoom);
  const rx = 5 * (1 - zoom), rz = -2.5 * (1 - zoom);
  const at = (sx: number, sy: number) => ({ x: px + (sx - 220) * s, y: py + (sy - 478) * s });

  const zin = life(t, T(0.5), T(1.85), 0.55, 0.35);
  const zs = cardSize('zinMT');
  const serverOk = E.back(prog(t, T(0.85), T(1.2)));
  const acct = typing(t, T(1.0), '51234870', 0.075);
  const pass = typing(t, T(1.75), '••••••••••', 0.035);
  const key = keyIndex(acct.pressed) >= 0 ? keyIndex(acct.pressed) : pass.pressed ? [1, 4, 7, 10, 2][Math.floor(t * 30) % 5] : -1;
  const mt4 = t >= T(2.85) && t < T(3.4);
  const tapConnect = T(3.95);
  const flowIn = T(3.7);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 14}px)` : undefined }}>
      <Headline text={L('Connect\n*MT4 & MT5*', 'اربط حسابك\n*MT4\u00A0&\u00A0MT5*')} t={t} tIn={T(0.2)} tOut={pick(T(1.95), T(3.35))} size={pick(104, 96)} x={pick(W / 2, 140)} y={pick(240, 340)} align={pick('center', 'left')} width={pick(960, 760)} />
      <Phone x={px} y={py} scale={s} rx={rx} ry={ry} rz={rz}
        over={<><Tap t={t} at={T(2.85)} x={pc[1].x} y={pc[1].y} /><Tap t={t} at={T(3.4)} x={pc[0].x} y={pc[0].y} /><Tap t={t} at={tapConnect} x={220} y={590} /></>}>
        <AppScreen name="connectMT" edit={root => {
          const flds = root.querySelectorAll<HTMLElement>('.body .fld span:not(.caret)');
          setText(flds[1], acct.text);
          setText(flds[2], pass.text);
          css(root, '.fld .caret', { opacity: String(acct.done ? 0 : caret(t)) });
          root.querySelectorAll<HTMLElement>('.plat .pc').forEach((el, i) => el.classList.toggle('on', i === (mt4 ? 1 : 0)));
          root.querySelectorAll<HTMLElement>('.kb .keys span').forEach((el, i) => { el.style.background = i === key ? '#6E7076' : ''; });
          css(root, '.cbtn', { transform: `scale(${1 - 0.05 * bell(prog(t, tapConnect - 0.12, tapConnect + 0.22))})` });
        }} />
      </Phone>
      {zin.on && (() => {
        const from = at(220, 400), to = { x: pick(W / 2, W * 0.66), y: from.y - pick(30, 20) };
        return (
          <Float x={lerp(from.x, to.x, zin.k)} y={lerp(from.y, to.y, zin.k) - zin.ko * 40} w={zs.w} h={zs.h}
            scale={lerp(s * 0.98, s * 1.3, zin.kb) * (1 - 0.2 * zin.ko)} opacity={Math.min(1, zin.k * 2) * (1 - zin.ko)} rot={lerp(rz, -1.5, zin.k)} blur={zin.ko * 6}>
            <UICard name="zinMT" edit={root => {
              const spans = root.querySelectorAll<HTMLElement>('.zfld > span:not(.zcaret)');
              setText(spans[1], acct.text);
              css(root, '.zcaret', { opacity: String(acct.done ? caret(t) : 1) });
              css(root, '.zfld .end', { transform: `scale(${Math.max(0, serverOk)})`, color: '#26BF61' });
              const fl = root.querySelectorAll<HTMLElement>('.zfld');
              if (fl[0]) fl[0].style.borderColor = serverOk > 0.5 ? 'rgba(38,191,97,.55)' : '';
              css(root, '.zenc', { opacity: String(E.out(prog(t, T(1.2), T(1.6)))) });
            }} />
          </Float>
        );
      })()}
      <Flow t={t} x={pick(W / 2, 520)} y={pick(380, H * 0.47)} gap={pick(300, 230)} size={pick(104, 88)} out={t1 - 0.25}
        appear={[flowIn, flowIn + 0.12, flowIn + 0.24]} pulses={[[0, flowIn + 0.35, flowIn + 0.65], [1, flowIn + 0.65, flowIn + 0.95]]}
        lit={[flowIn + 0.35, flowIn + 0.65, flowIn + 0.95]} />
    </div>
  );
};
