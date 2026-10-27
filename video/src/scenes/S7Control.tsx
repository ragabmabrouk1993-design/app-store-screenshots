/* Scene 7 — Automation without losing control. The Home dashboard with its connection status lifted out of
   the screen; then a channel is paused with one switch (the onboarding art's enlarged channel row). */
import React from 'react';
import { Phone } from '../components/Phone';
import { AppScreen, Isolate, UICard, nth, useSnap } from '../components/UI';
import { Headline } from '../components/Type';
import { Float } from '../components/Float';
import { Tap } from '../components/Tap';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, lerp, prog, wobble } from '../lib/time';
import { life } from '../lib/choreo';

export const S7Control: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, pick } = useLayout();
  const { L, flow } = useLang();
  const { cardSize, rect } = useSnap();
  const T = (s: number) => t0 + s;
  const enter = E.out(prog(t, T(0), T(0.7)));
  const exit = E.in(prog(t, t1 - 0.4, t1 + 0.05));
  const sc = pick(1.42, 0.88);
  const px = pick(W / 2, W * 0.68), py = pick(1250, H * 0.56) + (1 - enter) * 120;
  const ry = lerp(16, -7, enter) + wobble(t, 11, 0.5) * 1.5, rx = lerp(10, 4, enter), rz = lerp(-6, 2.5, enter);
  const push = E.inOut(prog(t, T(1.95), T(2.35)));
  const lift = life(t, T(0.65), T(1.85), 0.6, 0.4);
  const row = life(t, T(2.3), t1 - 0.35, 0.6, 0.3);
  const rs = cardSize('channelRow');
  const tapOff = T(2.75);
  const off = E.inOut(prog(t, tapOff, tapOff + 0.24));
  // Northline FX is the second channel in the list
  const at = (sx: number, sy: number) => ({ x: px + (sx - 220) * sc, y: py + (sy - 478) * sc });
  const rowAt = at(220, 246);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: (1 - exit) * Math.min(1, enter * 1.6), filter: exit > 0.01 || enter < 1 ? `blur(${exit * 16 + (1 - enter) * 10}px)` : undefined, transform: `scale(${1 + exit * 0.08})` }}>
      <Headline text={L('Automation without\nlosing *control.*', 'أتمتة دون أن\nتفقد *التحكّم.*')} t={t} tIn={T(0.2)} tOut={t1 - 0.5} size={pick(90, 84)} x={pick(W / 2, 140)} y={pick(240, 340)} align={pick('center', 'left')} width={pick(1000, 780)} />
      <Phone x={px} y={py} scale={sc} rx={rx} ry={ry} rz={rz}
        over={push > 0.5 ? <Tap t={t} at={tapOff} x={389} y={246} /> : undefined}>
        <AppScreen name="home" style={{ transform: `translateX(${-30 * push * flow}%)`, filter: push > 0 ? `brightness(${1 - 0.5 * push})` : undefined }} edit={root => {
          const s = nth(root, '.stats', 0);
          if (s) s.style.opacity = String(1 - 0.85 * lift.k * (1 - lift.ko));    // the lifted copy floats above
        }} />
        {push > 0 && (
          <AppScreen name="channels" style={{ transform: `translateX(${(1 - push) * 100 * flow}%)`, boxShadow: `${-20 * flow}px 0 40px rgba(0,0,0,.5)` }} edit={root => {
            const sw = root.querySelectorAll<HTMLElement>('.switch')[1];
            if (sw) sw.style.setProperty('--k', String(1 - off));
          }} />
        )}
      </Phone>
      {/* connection status: the two cards lift out of the Home screen and part slightly */}
      {lift.on && [0, 1].map(i => {
        const r = rect('home', '.stat', i), from = at(r[0] + r[2] / 2, r[1] + r[3] / 2);
        const k = E.out(prog(t, T(0.65) + i * 0.1, T(1.25) + i * 0.1)), kb = E.back(prog(t, T(0.65) + i * 0.1, T(1.25) + i * 0.1));
        const to = { x: pick(W / 2, W * 0.66) + (i ? 1 : -1) * r[2] * sc * 0.74, y: from.y - pick(170, 110) };
        return (
          <Float key={i} x={lerp(from.x, to.x, k)} y={lerp(from.y, to.y, k) - lift.ko * 30} w={r[2]} h={r[3]} scale={lerp(sc, sc * 1.3, kb) * (1 - 0.15 * lift.ko)}
            rot={lerp(rz, i ? 2 : -2, k)} opacity={Math.min(1, k * 3) * (1 - lift.ko)} blur={lift.ko * 6} z={70}
            style={{ borderRadius: 19 * sc * 1.3, boxShadow: '0 30px 50px -16px rgba(0,0,0,.8), 0 0 40px rgba(26,105,241,.35), 0 0 0 1.5px rgba(110,160,255,.35)' }}>
            <Isolate name="home" r={r} radius={19} edit={root => {
              root.querySelectorAll<HTMLElement>('.stat .dot').forEach((d, j) => {
                const kk = bell(((t - T(0.9) - j * 0.25) % 1.2) / 1.2);
                d.style.boxShadow = `0 0 0 ${5 * kk}px rgba(38,191,97,${0.35 * kk})`;
              });
            }} />
          </Float>
        );
      })}
      {/* one switch pauses a channel */}
      {row.on && (
        <Float x={lerp(rowAt.x, pick(W / 2, W * 0.66), row.k)} y={lerp(rowAt.y, rowAt.y - pick(40, 30), row.k)} w={rs.w} h={rs.h}
          scale={lerp(sc, sc * 1.28, row.kb)} rot={lerp(rz, -1.5, row.k)} opacity={Math.min(1, row.k * 3) * (1 - row.ko)} blur={row.ko * 6} z={70}>
          <UICard name="channelRow" edit={root => {
            const sw = root.querySelector<HTMLElement>('.switch');
            if (sw) sw.style.setProperty('--k', String(1 - off));
          }} />
          <div style={{ position: 'absolute', inset: 0 }}><Tap t={t} at={tapOff} x={rs.w - 18 - 31} y={rs.h / 2} w={rs.w} /></div>
        </Float>
      )}
    </div>
  );
};
