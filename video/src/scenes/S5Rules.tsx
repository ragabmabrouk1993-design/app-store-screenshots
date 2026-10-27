/* Scene 5 — Your channels. Your rules. Your risk.  A channel opens its own Settings (the app's Channel Settings
   screen): allowed symbols pop in, trade limits step up, then risk & position sizing with the screenshots'
   lot size calculator, and a pass over break-even, trailing stop and take-profit levels. */
import React from 'react';
import { Phone } from '../components/Phone';
import { AppScreen, SNAP, UICard, nth, useSnap } from '../components/UI';
import { Headline } from '../components/Type';
import { Float } from '../components/Float';
import { Tap } from '../components/Tap';
import { FONT } from '../lib/fonts';
import { C, cardShadow } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, kf, lerp, prog, wobble } from '../lib/time';
import { life } from '../lib/choreo';

// first channel avatar from the channels screen, for the "channel settings" tag
const AVATAR = (SNAP.screens.channels.match(/<span[^>]*class="av"[^>]*>[\s\S]*?<\/svg><\/span>/) || [''])[0];

const ChannelTag: React.FC = () => {
  const { ar, L, ls, dir } = useLang();
  return (
    <div dir={dir} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBlock: 12, paddingInlineStart: 12, paddingInlineEnd: 18, borderRadius: 20, background: C.card, border: `1px solid ${C.cardEdge}`, boxShadow: cardShadow, fontFamily: FONT, whiteSpace: 'nowrap' }}>
      <div dangerouslySetInnerHTML={{ __html: AVATAR }} />
      <div>
        <div style={{ font: `700 17px/1.2 ${FONT}`, color: '#fff' }}><bdi>Aurum Gold Signals</bdi></div>
        <div style={{ marginTop: 3, font: `${ar ? 500 : 400} 13px/${ar ? 1.3 : 1} ${FONT}`, color: '#8DB6FF', letterSpacing: ls('.02em') }}>{L('Channel settings', 'إعدادات القناة')}</div>
      </div>
    </div>
  );
};

export const S5Rules: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, H, pick, portrait } = useLayout();
  const { ar, L, flow } = useLang();
  const { cardSize, rect, scrollTo } = useSnap();
  const T = (s: number) => t0 + s;
  // tap targets on the settings list (pt; y relative to the unscrolled list): the + of each trade limit, the add-symbol chip, Fixed Price
  const mid = (r: number[]) => ({ x: r[0] + r[2] / 2, y: 24 + r[1] + r[3] / 2 });
  const plusA = mid(rect('settings', '.stepper .btn', 1)), plusB = mid(rect('settings', '.stepper .btn', 3));
  const addBtn = mid(rect('settings', '.addsym')), price = mid(rect('settings', '.ropt', 1));
  const enter = E.out(prog(t, T(0), T(0.6)));
  const exit = E.in(prog(t, t1 - 0.32, t1 + 0.05));
  const sc = pick(1.42, 0.88);
  const base = { x: pick(W / 2 + 10, W * 0.68), y: pick(1255, H * 0.56) };
  // close-up on Allowed Symbols, then back
  const zoom = kf(t, [[T(3.05), 0], [T(3.55), 1, E.inOut], [T(4.35), 1], [T(4.8), 0, E.inOut]]);
  const sym = rect('settings', '.symbols');
  const focus = { x: sym[0] + sym[2] / 2, y: 24 + sym[1] + sym[3] / 2 };
  const s2 = sc * pick(1.45, 1.5);
  const zoomTo = { x: pick(W / 2, W * 0.66) - (focus.x - 220) * s2, y: pick(1010, H * 0.55) - (focus.y - 478) * s2 };
  const s = lerp(sc, s2, zoom) * lerp(1.12, 1, enter) * (1 + 0.5 * exit);
  const px = lerp(base.x, zoomTo.x, zoom), py = lerp(base.y, zoomTo.y, zoom) - exit * 120;
  const rz = lerp(5, 0, zoom), ry = (-9 + wobble(t, 9, 0.5) * 1.5) * (1 - zoom), rx = 4 * (1 - zoom);

  const tapRow = T(1.1);
  const push = E.inOut(prog(t, T(1.25), T(1.65)));
  const tag = life(t, T(1.55), T(3.0), 0.6, 0.35);
  const plus1 = T(1.95), plus2 = T(2.4);
  const chipsAt = [T(3.4), T(3.55), T(3.7), T(3.85)], addAt = T(4.0);
  // scroll: top → risk → break-even
  const scroll = kf(t, [[T(4.45), 0], [T(5.1), scrollTo('risk'), E.inOut], [T(6.05), scrollTo('risk')], [T(6.6), scrollTo('breakeven'), E.inOut]]);
  const tapPrice = T(5.3);
  const calc = life(t, T(5.5), T(6.65), 0.65, 0.35);
  const cs = cardSize('calc');

  // the three-line stack; earlier lines dim as the next arrives
  const lines: Array<[string, number]> = L(['Your *channels.*', 'Your *rules.*', 'Your *risk.*'], ['*قنواتك.*', '*قواعدك.*', '*مخاطرتك.*'])
    .map((txt, i): [string, number] => [txt, [T(0.35), T(3.25), T(5.5)][i]]);
  const size = pick(92, 84), lh = size * (ar ? 1.3 : 1.06);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: (1 - exit) * Math.min(1, enter * 1.5), filter: exit > 0.01 || enter < 1 ? `blur(${exit * 14 + (1 - enter) * 10}px)` : undefined }}>
      {lines.map(([txt, tin], i) => {
        const next = lines[i + 1]?.[1] ?? 1e9;
        const dim = 1 - 0.68 * E.inOut(prog(t, next, next + 0.4));
        return (
          <div key={i} style={{ opacity: dim }}>
            <Headline text={txt} t={t} tIn={tin} tOut={t1 - 0.5} size={size} x={pick(W / 2, 140)} y={pick(205, 330) + i * lh} align={pick('center', 'left')} width={pick(960, 760)} stagger={0.09} />
          </div>
        );
      })}
      <Phone x={px} y={py} scale={s} rx={rx} ry={ry} rz={rz}
        over={<>
          <Tap t={t} at={tapRow} x={200} y={161} />
          {push > 0.5 && <>
            <Tap t={t} at={plus1} x={plusA.x} y={plusA.y} /><Tap t={t} at={plus2} x={plusB.x} y={plusB.y} />
            <Tap t={t} at={addAt} x={addBtn.x} y={addBtn.y} />
            <Tap t={t} at={tapPrice} x={30} y={price.y - scrollTo('risk')} />
          </>}
        </>}>
        <AppScreen name="channels" style={{ transform: `translateX(${-30 * push * flow}%)`, filter: push > 0 ? `brightness(${1 - 0.5 * push})` : undefined }} edit={root => {
          const row = nth(root, '.ch', 0);
          if (row) row.style.background = `rgba(255,255,255,${0.07 * bell(prog(t, tapRow - 0.1, tapRow + 0.35))})`;
        }} />
        {push > 0 && (
          <AppScreen name="settings" style={{ transform: `translateX(${(1 - push) * 100 * flow}%)`, boxShadow: `${-20 * flow}px 0 40px rgba(0,0,0,.5)` }} edit={root => {
            const scEl = root.querySelector<HTMLElement>('.sc');
            if (scEl) scEl.style.transform = `translateY(${-scroll}px)`;
            // allowed symbols appear one by one, then the + button answers a tap
            root.querySelectorAll<HTMLElement>('.symbols .schip').forEach((el, i) => {
              const k = E.back(prog(t, chipsAt[i], chipsAt[i] + 0.45));
              el.style.opacity = String(Math.min(1, prog(t, chipsAt[i], chipsAt[i] + 0.2)));
              el.style.transform = `scale(${0.4 + 0.6 * k})`;
              el.style.boxShadow = `0 0 ${24 * bell(prog(t, chipsAt[i], chipsAt[i] + 0.7))}px rgba(26,105,241,.7)`;
            });
            const add = root.querySelector<HTMLElement>('.addsym');
            if (add) add.style.transform = `scale(${1 - 0.08 * bell(prog(t, addAt - 0.1, addAt + 0.2))})`;
            // trade limits: Max active trades 3 → 4, Max trades per day 8 → 9
            const vals = root.querySelectorAll<HTMLElement>('.stepper .val');
            if (vals[0]) vals[0].textContent = t < plus1 ? '3' : '4';
            if (vals[1]) vals[1].textContent = t < plus2 ? '8' : '9';
            [plus1, plus2].forEach((p, i) => {
              const v = vals[i];
              if (v) v.style.boxShadow = `0 0 0 ${2 * bell(prog(t, p, p + 0.5))}px rgba(26,105,241,.9)`;
            });
            // risk: the Fixed Price amount lights up when chosen
            const inp = root.querySelector<HTMLElement>('.input');
            if (inp) { const k = bell(prog(t, tapPrice, tapPrice + 0.9)); inp.style.borderColor = k > 0.05 ? `rgba(26,105,241,${0.4 + 0.6 * k})` : ''; inp.style.boxShadow = `0 0 0 ${4 * k}px rgba(26,105,241,.2)`; }
          }} />
        )}
      </Phone>
      {tag.on && (
        <Float x={pick(W * 0.5, W * 0.6)} y={pick(560, H * 0.17)} w={250} h={68} scale={pick(2, 1.5) * lerp(0.85, 1, tag.kb)} rot={-2}
          opacity={Math.min(1, tag.k * 2) * (1 - tag.ko)} blur={(1 - tag.k) * 6 + tag.ko * 6} z={70}>
          <ChannelTag />
        </Float>
      )}
      {calc.on && (
        <Float x={pick(W * 0.56, W * 0.47)} y={pick(1180, H * 0.62)} w={cs.w} h={cs.h} scale={pick(2.75, 1.9) * lerp(0.8, 1, calc.kb) * (1 - 0.1 * calc.ko)} rot={lerp(9, 4, calc.k)}
          ry={portrait ? -8 * (1 - calc.k) : 0} opacity={Math.min(1, calc.k * 2) * (1 - calc.ko)} blur={calc.ko * 8} z={70}>
          <UICard name="calc" edit={root => {
            root.querySelectorAll<HTMLElement>('.cz-t').forEach((el, i) => {
              const k = E.out(prog(t, T(5.75) + i * 0.16, T(6.15) + i * 0.16));
              el.style.opacity = String(k); el.style.transform = `translateY(${(1 - k) * 8}px)`;
            });
            const res = root.querySelector<HTMLElement>('.cz-t.res');
            if (res) res.style.boxShadow = `0 6px 16px -6px rgba(26,105,241,.7), 0 0 ${30 * bell(prog(t, T(6.1), T(6.7)))}px rgba(61,132,255,.8)`;
          }} />
        </Float>
      )}
    </div>
  );
};
