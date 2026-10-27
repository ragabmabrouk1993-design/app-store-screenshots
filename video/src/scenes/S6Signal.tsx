/* Scene 6 — From signal to execution. A Telegram signal is detected, its values lift out into a parsed trade,
   the channel's rules are checked one by one, and the order reaches the MT5 account ("Order executed" is the
   screenshots' notification). The camera travels along the pipeline as the voice moves through it:
   down the stages in 9:16, across them in 16:9 (right to left in Arabic). The signal itself stays as posted, in
   English; Tragram's cards are in the composition's language. */
import React, { useMemo } from 'react';
import { Headline } from '../components/Type';
import { Float } from '../components/Float';
import { AppIcon, Ic, MTTile, TelegramIcon } from '../components/Icons';
import { SNAP, UICard, useSnap } from '../components/UI';
import { FONT, SF } from '../lib/fonts';
import { C, cardShadow } from '../lib/brand';
import { useLang } from '../lib/lang';
import { useLayout } from '../lib/layout';
import { E, bell, clamp, kf, lerp, prog } from '../lib/time';

const AVATAR = (SNAP.screens.channels.match(/<span[^>]*class="av"[^>]*>[\s\S]*?<\/svg><\/span>/) || [''])[0];
const PAIR = (SNAP.screens.home.match(/<span class="pair"[^>]*>[\s\S]*?<\/span>/) || [''])[0];   // XAU/USD icon, 26 pt

/** a native-size snippet of the app's markup (avatar 47 pt, pair 26 pt) drawn at `size` px */
const Native: React.FC<{ html: string; base: number; size: number }> = ({ html, base, size }) => (
  <span style={{ display: 'inline-block', width: size, height: size, flex: 'none', position: 'relative' }}>
    <span style={{ position: 'absolute', left: 0, top: 0, width: base, height: base, display: 'flex', transform: `scale(${size / base})`, transformOrigin: '0 0' }} dangerouslySetInnerHTML={{ __html: html }} />
  </span>
);

// the signal as posted, and the values Tragram reads from it
type Tok = { key: string; text: string };
const LINES: Array<Array<string | Tok>> = [
  ['🟢 ', { key: 'side', text: 'BUY' }, ' ', { key: 'sym', text: 'XAUUSD' }, ' @ ', { key: 'entry', text: '4412.50' }],
  ['SL ', { key: 'sl', text: '4398.00' }],
  ['TP1 ', { key: 'tp1', text: '4418.00' }],
  ['TP2 ', { key: 'tp2', text: '4430.00' }],
  ['TP3 ', { key: 'tp3', text: '4445.00' }],
];
const TOK = Object.fromEntries(LINES.flat().filter((p): p is Tok => typeof p !== 'string').map(p => [p.key, p.text]));
// labels in English and Arabic (the app's terms: وقف الخسارة, الهدف الأول …); values as read from the signal
const FIELDS: Array<{ key: string; label: [string, string]; value: string }> = [
  { key: 'sym', label: ['Symbol', 'الرمز'], value: 'XAUUSD' }, { key: 'side', label: ['Side', 'الاتجاه'], value: 'Buy' }, { key: 'entry', label: ['Entry', 'الدخول'], value: '4,412.50' },
  { key: 'sl', label: ['Stop loss', 'وقف الخسارة'], value: '4,398.00' }, { key: 'tp1', label: ['TP1', 'الهدف الأول'], value: '4,418.00' },
  { key: 'tp2', label: ['TP2', 'الهدف الثاني'], value: '4,430.00' }, { key: 'tp3', label: ['TP3', 'الهدف الثالث'], value: '4,445.00' },
];

// card geometry, in card units (u = px per unit)
const CW = 400;
const H_ = { a: 296, b: 234, c: 268, d: 186 };
const MSG = { x: 24, y: 92, lh: 38, fs: 25 };
// parsed-card tiles: symbol, side, entry on the first row; stop loss and the three targets on the second
const slot = (i: number) => (i < 3 ? { x: 20 + i * 122, y: 62, w: 114 } : { x: 20 + (i - 3) * 91.5, y: 146, w: 84 });

const Label: React.FC<{ n: string; text: string; on: number; u: number }> = ({ n, text, on, u }) => {
  const { ar } = useLang();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 * u, font: `700 ${(ar ? 13 : 11) * u}px/1 ${FONT}`, letterSpacing: ar ? 0 : '.14em', textTransform: 'uppercase', whiteSpace: 'nowrap', color: on > 0.5 ? '#8DB6FF' : 'rgba(141,182,255,.45)' }}>
      <span style={{ width: 8 * u, height: 8 * u, borderRadius: 8 * u, background: on > 0.5 ? '#3D86FF' : 'rgba(61,134,255,.3)', boxShadow: on > 0.5 ? `0 0 ${10 * u}px #3D86FF` : undefined }} />
      {n}&nbsp;&nbsp;{text}
    </div>
  );
};

export const S6Signal: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const { W, pick, portrait } = useLayout();
  const { ar, L, ls, flow } = useLang();
  const { cardSize } = useSnap();
  const T = (s: number) => t0 + s;
  // Arabic mirrors the stage row: a box at English left x and width w goes to W - x - w
  const mx = (x: number, w: number) => (ar ? W - x - w : x);
  const u = pick(1.75, 1.08);
  const exit = E.in(prog(t, t1 - 0.3, t1 + 0.05));

  // stage times, on the voice: "When a signal arrives, / Tragram detects it, / processes your rules, / and prepares eligible trades…"
  const tArrive = T(0.35), tScan = T(1.75), tHi = T(2.2), tFly = T(2.75), tRules = T(3.25), tExec = T(4.65), tOrder = T(5.15), tNotif = T(5.65);

  // layout: 9:16 stacks the stages and the camera moves down; 16:9 sets them in a row and the camera moves right
  const GAP = 52;
  const ys = { a: 0, b: H_.a + GAP, c: H_.a + H_.b + 2 * GAP, d: H_.a + H_.b + H_.c + 3 * GAP };
  const top0 = 560, X0 = (W - CW * u) / 2;
  const camY = portrait ? kf(t, [[T(2.85), 0], [T(3.45), top0 + ys.b * u - 545, E.inOut], [T(4.5), top0 + ys.b * u - 545], [T(5.2), 1215, E.inOut], [t1, 1250, E.linear]]) : 0;
  const GX = 86, rowTop = 400;
  const camX = portrait ? 0 : kf(t, [[T(4.3), 0], [T(5.0), CW * u + GX, E.inOut], [t1, CW * u + GX + 40, E.linear]]);
  const at = (k: 'a' | 'b' | 'c' | 'd', i: number) => portrait
    ? { x: X0, y: top0 + ys[k] * u - camY }
    : { x: 130 + i * (CW * u + GX) - camX, y: rowTop };
  const A = at('a', 0), B = at('b', 1), Cc = at('c', 2), D = at('d', 3);

  // measure the message so each value knows where it starts
  const toks = useMemo(() => {
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.font = `500 ${MSG.fs}px ${SF}`;
    const out: Record<string, { x: number; y: number }> = {};
    LINES.forEach((line, li) => {
      let x = MSG.x;
      line.forEach(part => {
        const s = typeof part === 'string' ? part : part.text;
        if (typeof part !== 'string') out[part.key] = { x, y: MSG.y + li * MSG.lh };
        x += ctx.measureText(s).width;
      });
    });
    return out;
  }, []);

  const kA = E.out(prog(t, tArrive, tArrive + 0.6)), kB = E.out(prog(t, tFly - 0.1, tFly + 0.45)), kC = E.out(prog(t, tRules, tRules + 0.5)), kD = E.out(prog(t, tExec, tExec + 0.5));
  const scan = prog(t, tScan, tScan + 0.5);
  const card = (p: { x: number; y: number }, h: number, k: number, extra?: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', left: mx(p.x, CW * u), top: p.y + (1 - k) * 50 * (portrait ? 1 : 0), width: CW * u, height: h * u, borderRadius: 26 * u, background: C.card,
    border: `${u}px solid ${C.cardEdge}`, boxShadow: cardShadow, fontFamily: FONT, overflow: 'hidden', opacity: clamp(k * 1.5), direction: ar ? 'rtl' : 'ltr',
    transform: portrait ? undefined : `translateX(${(1 - k) * 60 * flow}px)`, ...extra,
  });
  // dashed connector with a light pulse, from one stage to the next
  const link = (p: { x: number; y: number }, hp: number, q: { x: number; y: number }, ta: number) => {
    const kp = prog(t, ta, ta + 0.5), vis = prog(t, ta - 0.1, ta + 0.1);
    const vert = portrait;
    const x0 = vert ? W / 2 : p.x + CW * u, y0 = vert ? p.y + hp * u : p.y + 110 * u;
    const len = vert ? q.y - 40 * u - y0 : q.x - x0;
    if (len <= 0) return null;
    const along = ar && !vert ? 1 - E.inOut(kp) : E.inOut(kp);     // the pulse runs right to left in the Arabic row
    return (
      <div style={{ position: 'absolute', left: vert ? x0 - 1.5 : mx(x0, len), top: vert ? y0 : y0 - 1.5, width: vert ? 3 : len, height: vert ? len : 3, opacity: vis,
        background: `repeating-linear-gradient(${vert ? 180 : 90}deg, rgba(140,180,255,.5) 0 10px, transparent 10px 20px)` }}>
        {kp > 0 && kp < 1 && <div style={{ position: 'absolute', [vert ? 'left' : 'top']: -8, [vert ? 'top' : 'left']: along * len - 50, width: vert ? 19 : 100, height: vert ? 100 : 19, borderRadius: 10, opacity: bell(kp),
          background: 'radial-gradient(closest-side, #EAF6FF 0%, #5CD3FF 35%, rgba(26,105,241,0) 100%)' }} />}
      </div>
    );
  };
  const labelAt = (p: { x: number; y: number }, k: number, n: string, text: string, on: number) =>
    k > 0 ? <div style={{ position: 'absolute', left: mx(p.x, CW * u), width: CW * u, paddingInline: 4 * u, top: p.y - (ar ? 34 : 30) * u, opacity: k, direction: ar ? 'rtl' : 'ltr' }}><Label n={n} text={text} on={on} u={u} /></div> : null;

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - exit, filter: exit > 0.01 ? `blur(${exit * 12}px)` : undefined }}>
      {/* the stages fade out as they travel under the header (9:16) or off the left edge (16:9) */}
      <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: portrait ? 'linear-gradient(180deg, transparent 0, transparent 420px, #000 520px)' : `linear-gradient(${ar ? 270 : 90}deg, transparent 0, transparent 60px, #000 140px)` }}>
      {kB > 0 && link(A, H_.a, B, tFly - 0.25)}
      {kC > 0 && link(B, H_.b, Cc, tRules - 0.3)}
      {kD > 0 && link(Cc, H_.c, D, tExec - 0.35)}

      {/* A — the Telegram post */}
      {kA > 0 && (
        <div style={card(A, H_.a, kA, { background: 'linear-gradient(180deg, #1A2433 0%, #141C29 100%)' })}>
          <div style={{ position: 'absolute', insetInlineStart: 20 * u, top: 18 * u, display: 'flex', alignItems: 'center', gap: 12 * u }}>
            <Native html={AVATAR} base={47} size={46 * u} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 * u, font: `700 ${17 * u}px/1.2 ${FONT}`, color: '#fff' }}><bdi>Aurum Gold Signals</bdi> <TelegramIcon size={17 * u} /></div>
              <div style={{ marginTop: 3 * u, font: `400 ${13 * u}px/1 ${SF}`, color: C.sub }}>{L('12,480 subscribers', '12,480 مشترك')}</div>
            </div>
          </div>
          {LINES.map((line, li) => (
            <div key={li} dir="ltr" style={{ position: 'absolute', left: MSG.x * u, top: (MSG.y + li * MSG.lh) * u, whiteSpace: 'pre', font: `500 ${MSG.fs * u}px/1 ${SF}`, color: '#E8EEF8' }}>
              {line.map((part, pi) => {
                if (typeof part === 'string') return <span key={pi}>{part}</span>;
                const i = FIELDS.findIndex(f => f.key === part.key);
                const k = E.out(prog(t, tHi + i * 0.05, tHi + i * 0.05 + 0.3));
                const gone = prog(t, tFly + i * 0.04, tFly + i * 0.04 + 0.08);
                return <span key={pi} style={{ borderRadius: 6 * u, background: `rgba(26,105,241,${0.34 * k * (1 - gone)})`, boxShadow: `0 0 ${12 * u}px rgba(61,132,255,${0.45 * k * (1 - gone)})`,
                  color: gone > 0.5 ? 'rgba(232,238,248,.3)' : k > 0.5 ? '#fff' : undefined }}>{part.text}</span>;
              })}
            </div>
          ))}
          {/* views and time: bottom right in both languages, clear of the (left to right) signal text */}
          <div style={{ position: 'absolute', right: 20 * u, bottom: 14 * u, font: `400 ${12.5 * u}px/1 ${SF}`, color: C.sub }}>{ar ? <>3:12 ص · <bdi dir="ltr">👁 12.4K</bdi></> : '👁 12.4K · 3:12 AM'}</div>
          {/* detection: a band of light reads the post */}
          {scan > 0 && scan < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: lerp(-60, H_.a, E.inOut(scan)) * u, height: 60 * u, background: 'linear-gradient(180deg, rgba(92,211,255,0), rgba(92,211,255,.22) 50%, rgba(92,211,255,0))', borderBottom: `${u}px solid rgba(160,225,255,.6)` }} />}
        </div>
      )}
      {labelAt(A, kA, '01', L('Signal detected', 'رصد الإشارة'), prog(t, tScan, tScan + 0.1))}

      {/* B — the parsed trade */}
      {kB > 0 && (
        <div style={card(B, H_.b, kB)}>
          <div style={{ position: 'absolute', insetInlineStart: 20 * u, top: 18 * u, display: 'flex', alignItems: 'center', gap: 10 * u, font: `700 ${15 * u}px/1 ${FONT}`, color: '#fff' }}>
            <AppIcon size={24 * u} /> {L('Trade read from the signal', 'الصفقة كما قُرئت من الإشارة')}
          </div>
          {FIELDS.map((f, i) => {
            const s = slot(i), k = E.out(prog(t, tFly + i * 0.04 + 0.35, tFly + i * 0.04 + 0.6));
            return (
              <div key={f.key} style={{ position: 'absolute', insetInlineStart: s.x * u, top: s.y * u, width: s.w * u, height: 70 * u, borderRadius: 12 * u, padding: `${12 * u}px ${10 * u}px`,
                background: 'rgba(255,255,255,.05)', border: `${u}px solid rgba(255,255,255,.08)`, boxShadow: `0 0 ${18 * u * bell(prog(t, tFly + i * 0.04 + 0.35, tFly + i * 0.04 + 0.9))}px rgba(61,132,255,.6)` }}>
                <div style={{ font: `700 ${(ar ? 10.5 : 9) * u}px/1 ${FONT}`, letterSpacing: ls('.1em'), textTransform: 'uppercase', color: '#8DB6FF', whiteSpace: 'nowrap', marginTop: ar ? -2 * u : 0 }}>{f.label[ar ? 1 : 0]}</div>
                <div style={{ marginTop: (ar ? 8 : 9) * u, font: `700 ${(i < 3 ? 19 : 15.5) * u}px/1 ${FONT}`, letterSpacing: '-0.01em', whiteSpace: 'nowrap', color: f.key === 'side' ? C.primaryHi : '#fff', opacity: k }}>{f.value}</div>
              </div>
            );
          })}
        </div>
      )}
      {labelAt(B, kB, '02', L('Signal parsed', 'تحليل الإشارة'), 1)}
      {/* the values fly from the post into the trade */}
      {FIELDS.map((f, i) => {
        const k = prog(t, tFly + i * 0.04, tFly + i * 0.04 + 0.42);
        if (k <= 0 || k >= 1) return null;
        const src = toks[f.key], dst = slot(i), e = E.inOut(k);
        // from the value in the post (English, left to right) to the start of its tile: the tile's left edge, or its
        // right edge in Arabic, where the chip lands by its right side
        const x0 = mx(A.x, CW * u) + src.x * u, y0 = A.y + (src.y - 4) * u, y1 = B.y + (dst.y + 26) * u;
        const x1 = ar ? mx(B.x, CW * u) + (CW - dst.x - 10) * u : B.x + (dst.x + 10) * u;
        const arc = Math.sin(Math.PI * e) * (portrait ? 0 : 90 * u);
        return (
          <div key={f.key} style={{ position: 'absolute', left: lerp(x0, x1, e), top: lerp(y0, y1, e) - arc, zIndex: 80, padding: `${4 * u}px ${5 * u}px`, borderRadius: 7 * u, transform: ar ? `translateX(${-100 * e}%)` : undefined,
            background: 'rgba(26,105,241,.88)', boxShadow: `0 0 ${24 * u}px rgba(61,132,255,.9)`, font: `600 ${MSG.fs * u * lerp(1, 0.78, e)}px/1 ${SF}`, color: '#fff', whiteSpace: 'nowrap',
            opacity: 1 - prog(t, tFly + i * 0.04 + 0.34, tFly + i * 0.04 + 0.42) }}>{TOK[f.key]}</div>
        );
      })}

      {/* C — the channel's rules */}
      {kC > 0 && (
        <div style={card(Cc, H_.c, kC)}>
          <div style={{ position: 'absolute', insetInlineStart: 20 * u, top: 18 * u, display: 'flex', alignItems: 'center', gap: 10 * u, whiteSpace: 'nowrap' }}>
            <Native html={AVATAR} base={47} size={24 * u} />
            <span style={{ font: `700 ${15 * u}px/1 ${FONT}`, color: '#fff' }}><bdi>Aurum Gold Signals</bdi></span>
            <span style={{ font: `400 ${13 * u}px/1 ${FONT}`, color: C.sub }}>{L('· your rules', '· قواعدك')}</span>
          </div>
          {(L([['Allowed symbol', 'XAU'], ['Trade limits', '2 of 4 active'], ['Lot size', '0.12 lot'], ['Stop loss', 'Within max distance']],
            [['الرمز المسموح', 'XAU'], ['حدود التداول', '2 من 4 نشطة'], ['حجم العقد', '0.12 لوت'], ['وقف الخسارة', 'ضمن الحد المسموح']]) as Array<[string, string]>).map(([label, v], i) => {
            const value: React.ReactNode = v === 'XAU' ? <><Native html={PAIR} base={26} size={20 * u} />&nbsp;<bdi dir="ltr">XAU / USD</bdi></> : v;
            const ti = tRules + 0.3 + i * 0.27, ok = E.back(prog(t, ti, ti + 0.3)), sweep = prog(t, ti - 0.22, ti + 0.05);
            return (
              <div key={i} style={{ position: 'absolute', left: 12 * u, right: 12 * u, top: (58 + i * 51) * u, height: 44 * u, borderRadius: 12 * u, display: 'flex', alignItems: 'center', padding: `0 ${12 * u}px`,
                background: `linear-gradient(${ar ? 270 : 90}deg, rgba(61,132,255,${0.22 * bell(sweep)}) 0%, rgba(255,255,255,.04) 100%)` }}>
                <span style={{ width: 22 * u, height: 22 * u, marginInlineEnd: 12 * u, position: 'relative', flex: 'none' }}>
                  <span style={{ position: 'absolute', inset: 0, borderRadius: 22 * u, border: `${1.5 * u}px solid rgba(255,255,255,.25)`, opacity: 1 - clamp(ok) }} />
                  <span style={{ position: 'absolute', inset: 0, color: C.green, transform: `scale(${Math.max(0, ok)})` }}><Ic name="checkC" size={22 * u} /></span>
                </span>
                <span style={{ font: `700 ${15 * u}px/1 ${FONT}`, color: '#fff', whiteSpace: 'nowrap' }}>{label}</span>
                <span style={{ marginInlineStart: 'auto', font: `400 ${14 * u}px/1 ${FONT}`, color: '#C9D3E3', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{value}</span>
              </div>
            );
          })}
        </div>
      )}
      {labelAt(Cc, kC, '03', L('Rules validated', 'التحقق من القواعد'), prog(t, tRules + 1.4, tRules + 1.45))}

      {/* D — the MT5 account receives the order */}
      {kD > 0 && (
        <div style={card(D, H_.d, kD)}>
          <div style={{ position: 'absolute', left: 20 * u, top: 18 * u, right: 20 * u, display: 'flex', alignItems: 'center', gap: 12 * u }}>
            <MTTile size={44 * u} />
            <div style={{ whiteSpace: 'nowrap' }}>
              <div style={{ font: `700 ${17 * u}px/1.2 ${FONT}`, color: '#fff' }}><bdi dir="ltr">MT5 · #51234870</bdi></div>
              <div style={{ marginTop: 4 * u, font: `400 ${13 * u}px/1 ${FONT}`, color: C.sub }}>YourBroker-Live</div>
            </div>
            <div style={{ marginInlineStart: 'auto', display: 'flex', alignItems: 'center', gap: 6 * u, font: `400 ${13 * u}px/1 ${FONT}`, color: C.sub }}>
              <span style={{ width: 9 * u, height: 9 * u, borderRadius: 9 * u, background: C.green, boxShadow: `0 0 ${8 * u}px ${C.green}` }} />{L('Connected', 'متصل')}
            </div>
          </div>
          {/* the incoming order, in the app's order-row style */}
          {(() => {
            const k = E.out(prog(t, tOrder, tOrder + 0.5)), flash = bell(prog(t, tOrder + 0.2, tOrder + 0.9));
            return (
              <div style={{ position: 'absolute', left: 12 * u, right: 12 * u, top: 82 * u, height: 90 * u, borderRadius: 14 * u, padding: `0 ${14 * u}px`, display: 'flex', alignItems: 'center', gap: 12 * u,
                background: 'rgba(255,255,255,.05)', boxShadow: `inset 0 0 0 ${u}px rgba(61,132,255,${0.7 * flash})`, opacity: k, transform: `translateY(${(1 - k) * -40 * u}px)` }}>
                <Native html={PAIR} base={26} size={34 * u} />
                <div style={{ whiteSpace: 'nowrap' }}>
                  <div style={{ font: `700 ${16 * u}px/1 ${FONT}`, color: '#fff' }}>XAUUSD</div>
                  {/* the app keeps trade rows in English, left to right, in Arabic too (ar.css .order .det) */}
                  <div dir="ltr" style={{ marginTop: 8 * u, font: `400 ${14 * u}px/1 ${FONT}` }}><span style={{ color: C.primary }}>Buy 0.12 lot </span><span style={{ color: C.sub }}>at 4,412.50</span></div>
                </div>
                <div style={{ marginInlineStart: 'auto', display: 'flex', gap: 5 * u }}>
                  {['SL 4,398', 'TP 4,418'].map(s => <span key={s} style={{ height: 25 * u, padding: `0 ${9 * u}px`, borderRadius: 21 * u, background: '#292929', font: `700 ${10 * u}px/${25 * u}px ${FONT}`, color: '#fff', whiteSpace: 'nowrap' }}>{s}</span>)}
                </div>
              </div>
            );
          })()}
        </div>
      )}
      {labelAt(D, kD, '04', L('MT4 / MT5 execution', 'التنفيذ على MT4 / MT5'), prog(t, tOrder, tOrder + 0.1))}
      {t >= tNotif && (() => {
        const k = E.back(prog(t, tNotif, tNotif + 0.55)), ns = cardSize('notifExecuted');
        return (
          <Float x={D.x + (CW * u) / 2} y={D.y + H_.d * u + 34 * u + (ns.h * u) / 2} w={ns.w} h={ns.h} scale={u * 0.98 * lerp(0.8, 1, k)} opacity={clamp(k * 2)} blur={(1 - clamp(k)) * 6} z={90}>
            <UICard name="notifExecuted" />
          </Float>
        );
      })()}

      </div>
      <div style={{ position: 'absolute', inset: 0, zIndex: 96 }}>
        <Headline text={L(pick('From signal\nto *execution.*', 'From signal to *execution.*'), pick('من الإشارة\nإلى *التنفيذ.*', 'من الإشارة إلى *التنفيذ.*'))} t={t} tIn={T(0.0)} tOut={t1 - 0.45} size={pick(96, 80)} x={pick(W / 2, 130)} y={pick(205, 110)} align={pick('center', 'left')} width={pick(960, 1600)} />
      </div>
    </div>
  );
};
