/* Tragram-Tour-AR: the app from A to Z, in Arabic, 1920 x 1080. The phone shows the design's own screens
   (translated and mirrored right to left by public/tour/screens/*.html); the left side carries the chapter and
   the narration as animated Arabic captions, so the preview reads without sound. Timing: data.ts. */
import React from 'react';
import { AbsoluteFill, Html5Audio, continueRender, delayRender, getInputProps, staticFile } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { AppIcon, MTTile, TelegramIcon } from '../components/Icons';
import { LogoSymbol, Wordmark } from '../components/Logo';
import { Phone } from '../components/Phone';
import { Flow } from '../components/Flow';
import { Tap } from '../components/Tap';
import { Sprite } from '../components/UI';
import { C, cardShadow } from '../lib/brand';
import { LangContext } from '../lib/lang';
import { E, clamp, kf, lerp, prog, useT, wobble } from '../lib/time';
import { Screen } from './Screen';
import { TOUR, Line } from './data';

// IBM Plex Sans Arabic for the video's own Arabic type (the same family the screens use)
const AR_FONT = "'Tour Arabic', 'IBM Plex Sans Arabic', -apple-system, system-ui, sans-serif";
if (typeof document !== 'undefined') {
  const handle = delayRender('Loading IBM Plex Sans Arabic');
  Promise.all([400, 500, 600, 700].flatMap(w => ['arabic', 'latin'].map(sub =>
    new FontFace('Tour Arabic', `url(${staticFile(`tour/fonts/ibm-plex-sans-arabic-${sub}-${w}-normal.woff2`)})`, {
      weight: String(w),
      unicodeRange: sub === 'arabic' ? 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFC, U+200C-200F' : 'U+0000-00FF, U+2000-206F, U+20AC, U+2122',
    }).load().then(f => document.fonts.add(f)))))
    .catch(err => console.warn('Arabic font failed to load', err))
    .finally(() => continueRender(handle));
}

const { lines: LINES, chapters: CHAPTERS, duration: DURATION } = TOUR;
export const TOUR_DURATION = DURATION;
const AUDIO = (getInputProps() as { audio?: string }).audio ?? 'tour-mix.wav';
const LATIN = /[A-Za-z0-9]/;
const toAr = (n: number) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

// ---------------------------------------------------------------- layout (final, right-to-left coordinates)
const PHONE_X = 1420, PHONE_Y = 545, PHONE_S = 0.9;
const PANEL = { left: 150, right: 1130 };

// when the phone is on screen: from line 3 to line 36, and again from line 39 to line 45
const span = (from: number, to: number) => [LINES.find(l => l.n === from)!.a, LINES.find(l => l.n === to)!.b] as const;
const PHONE_ON = [span(3, 36), span(39, 45)];
const SIGNAL = span(37, 38);
const OUTRO_AT = LINES.find(l => l.n === 46)!.a;

// every shot in order; consecutive shots of one screen share one iframe (group)
type FlatShot = Line['shots'][number] & { g: number };
const SHOTS: FlatShot[] = [];
LINES.forEach(l => l.shots.forEach(s => {
  const prev = SHOTS[SHOTS.length - 1];
  const g = prev && prev.s === s.s && Math.abs(prev.b - s.a) < 0.01 ? prev.g : (prev ? prev.g + 1 : 0);
  SHOTS.push({ ...s, g });
}));
const PUSH = 0.55;

// ---------------------------------------------------------------- the phone and its screens
const PhoneScreens: React.FC<{ t: number }> = ({ t }) => {
  let i = SHOTS.findIndex(s => t >= s.a && t < s.b);
  if (i < 0) { i = 0; SHOTS.forEach((s, k) => { if (s.a <= t) i = k; }); }   // between lines: the screen last shown
  const cur = SHOTS[i];
  const groupStart = SHOTS.find(s => s.g === cur.g)!.a;
  const prev = SHOTS.filter(s => s.g === cur.g - 1).pop();
  const k = prev ? E.inOut(prog(t, groupStart, groupStart + PUSH)) : 1;
  const next = SHOTS.find(s => s.g === cur.g + 1);
  const scrollOf = (s: FlatShot) => (s.scroll ? lerp(s.scroll[0], s.scroll[1], E.inOut(prog(t, s.a + 0.6, s.b - 0.4))) : 0);
  const items: React.ReactNode[] = [];
  if (prev && k < 1) {
    // right to left: the new screen comes in from the left, the old one moves right under it and darkens
    items.push(<div key={`g${prev.g}`} style={{ position: 'absolute', inset: 0, transform: `translateX(${132 * k}px)` }}>
      <Screen name={prev.s} scroll={scrollOf(prev)} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.45 * k }} />
    </div>);
  }
  items.push(<div key={`g${cur.g}`} style={{ position: 'absolute', inset: 0, transform: `translateX(${-440 * (1 - k)}px)`, boxShadow: k < 1 ? '20px 0 40px rgba(0,0,0,.5)' : undefined }}>
    <Screen name={cur.s} scroll={scrollOf(SHOTS.filter(s => s.g === cur.g).find(s => t >= s.a && t < s.b) || cur)} />
  </div>);
  // load the next screen a moment early, out of sight, so the push never waits
  if (next && next.a - t < 1.2) items.push(<div key={`g${next.g}`} style={{ position: 'absolute', inset: 0, visibility: 'hidden' }}><Screen name={next.s} /></div>);
  return <>{items}</>;
};

const PhoneLayer: React.FC<{ t: number }> = ({ t }) => {
  const vis = PHONE_ON.map(([a, b]) => Math.min(E.out(prog(t, a - 0.2, a + 0.9)), 1 - E.inOut(prog(t, b - 0.1, b + 0.7)))).reduce((m, v) => Math.max(m, v), 0);
  if (vis <= 0) return null;
  const taps = SHOTS.filter(s => s.tap && t > s.a && t < s.b + 1).map((s, i) => <Tap key={i} t={t} at={lerp(s.a, s.b, s.tap![2])} x={s.tap![0]} y={s.tap![1]} />);
  return (
    <Phone x={1920 - (PHONE_X + 260 * (1 - vis))} y={PHONE_Y + wobble(t, 4, 0.35) * 6} scale={PHONE_S * (0.94 + 0.06 * vis)}
      ry={-14 * (1 - vis)} opacity={vis} glow={0.85} over={<>{taps}</>}>
      <PhoneScreens t={t} />
    </Phone>
  );
};

// ---------------------------------------------------------------- captions
// A caption is revealed word by word. Some words travel together, so the right-to-left line never splits them:
// a button name in «» (shown in the accent colour, without the marks) and a run of Latin words (App Store, Google
// Play), which keeps its own left-to-right order. Trailing Arabic punctuation stays outside the group.
type Tok = { text: string; tail: string; kind: 'ar' | 'latin' | 'label'; at: number; head?: string };
const ARABIC = /[\u0600-\u06FF]/, TAIL = /([،.:؛!؟]+)$/;
const tokens = (text: string): Tok[] => {
  const ws = text.split(/\s+/).filter(Boolean), out: Tok[] = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    const q = w.indexOf('«');
    if (q >= 0 && q <= 1) {            // «label», or و«label» (and …)
      let j = i; while (j < ws.length - 1 && !ws[j].includes('»')) j++;
      const all = ws.slice(i, j + 1).join(' '), m = all.match(/^(.?)«(.*)»(.*)$/);
      out.push({ head: m ? m[1] : '', text: m ? m[2] : all.replace(/[«»]/g, ''), tail: m ? m[3] : '', kind: 'label', at: i }); i = j; continue;
    }
    const isLatin = (x: string) => LATIN.test(x) && !ARABIC.test(x.replace(TAIL, ''));
    if (isLatin(w)) {
      let j = i; while (j < ws.length - 1 && isLatin(ws[j + 1]) && !TAIL.test(ws[j])) j++;
      const all = ws.slice(i, j + 1).join(' '), m = all.match(TAIL);
      out.push({ text: m ? all.slice(0, -m[1].length) : all, tail: m ? m[1] : '', kind: 'latin', at: i }); i = j; continue;
    }
    out.push({ text: w, tail: '', kind: 'ar', at: i });
  }
  return out;
};

const Caption: React.FC<{ t: number; line: Line; center?: boolean }> = ({ t, line, center }) => {
  const toks = tokens(line.text), count = line.text.split(/\s+/).filter(Boolean).length;
  const dur = line.b - line.a;
  const speak = Math.max(1.2, dur * 0.82);
  const out = 1 - E.inOut(prog(t, line.b - 0.05, line.b + 0.35));
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', direction: 'rtl', justifyContent: center ? 'center' : undefined, columnGap: 15, rowGap: 6, opacity: out, transform: `translateY(${-16 * (1 - out)}px)` }}>
      {toks.map((w, i) => {
        const at = line.a + (speak * w.at) / count;
        const k = E.out(prog(t, at - 0.05, at + 0.4));
        return (
          <span key={i} style={{
            display: 'inline-block', opacity: k, transform: `translateY(${18 * (1 - k)}px)`, filter: k < 0.99 ? `blur(${5 * (1 - k)}px)` : undefined,
            unicodeBidi: 'isolate', direction: 'rtl', whiteSpace: 'nowrap',
          }}>
            {w.head && <span style={{ color: C.ink }}>{w.head}</span>}
            <span style={{ color: w.kind === 'ar' ? C.ink : C.primaryHi, fontWeight: w.kind === 'label' ? 700 : undefined,
              direction: w.kind === 'latin' ? 'ltr' : 'rtl', unicodeBidi: 'isolate', display: 'inline-block' }}>{w.text}</span>
            {w.tail && <span style={{ color: C.ink }}>{w.tail}</span>}
          </span>
        );
      })}
    </div>
  );
};

const TextPanel: React.FC<{ t: number }> = ({ t }) => {
  const line = LINES.find(l => t >= l.a - 0.02 && t < l.b + 0.4);
  const ch = CHAPTERS.filter(c => t >= c.a).pop()!;
  const inGap = ch.i > 0 && t < ch.first;
  // the chapter title fills the panel during its gap, then settles into the label above the caption
  const big = ch.i > 0 ? Math.min(E.out(prog(t, ch.a, ch.a + 0.6)), 1 - E.inOut(prog(t, ch.first - 0.35, ch.first + 0.1))) : 0;
  const label = ch.i === 0 ? E.out(prog(t, 2.0, 2.8)) : E.out(prog(t, ch.first - 0.1, ch.first + 0.5));
  const panelOut = 1 - E.inOut(prog(t, OUTRO_AT - 0.4, OUTRO_AT + 0.2));
  return (
    <div style={{ position: 'absolute', left: PANEL.left, top: 0, width: PANEL.right - PANEL.left, height: 1080, direction: 'rtl', fontFamily: AR_FONT, opacity: panelOut }}>
      {big > 0 && (
        <div style={{ position: 'absolute', right: 0, top: 360, width: '100%', opacity: big, transform: `translateY(${30 * (1 - big)}px)` }}>
          <div style={{ fontSize: 150, fontWeight: 700, lineHeight: 1, color: 'transparent', background: `linear-gradient(180deg, ${C.primaryHi}, ${C.primary})`, WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>{toAr(ch.i)}</div>
          <div style={{ marginTop: 18, fontSize: 74, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{ch.title}</div>
        </div>
      )}
      {!inGap && line && ch.i < 12 && (
        <div style={{ position: 'absolute', right: 0, top: 300, width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: label, transform: `translateY(${14 * (1 - label)}px)`, marginBottom: 34 }}>
            {ch.i > 0 && <div style={{ minWidth: 58, height: 58, borderRadius: 29, background: 'rgba(26,105,241,.18)', boxShadow: 'inset 0 0 0 1.5px rgba(90,151,255,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, color: C.primaryHi }}>{toAr(ch.i)}</div>}
            <div style={{ fontSize: 32, fontWeight: 600, color: C.copy }}>{ch.title}</div>
          </div>
          <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.55, color: C.ink }}>
            <Caption key={line.n} t={t} line={line} />
          </div>
        </div>
      )}
    </div>
  );
};

// chapter progress along the bottom of the panel, right to left
const Progress: React.FC<{ t: number }> = ({ t }) => {
  const k = E.out(prog(t, 2.2, 3.2)) * (1 - E.inOut(prog(t, OUTRO_AT - 0.3, OUTRO_AT + 0.4)));
  if (k <= 0) return null;
  const n = CHAPTERS.length, gap = 8, w = (PANEL.right - PANEL.left - gap * (n - 1)) / n;
  return (
    <div style={{ position: 'absolute', left: PANEL.left, top: 968, width: PANEL.right - PANEL.left, height: 5, display: 'flex', flexDirection: 'row-reverse', gap, opacity: k }}>
      {CHAPTERS.map(c => {
        const f = clamp((t - c.a) / (c.b - c.a));
        return <div key={c.i} style={{ width: w, height: 5, borderRadius: 3, background: 'rgba(255,255,255,.12)', overflow: 'hidden', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: `${f * 100}%`, height: '100%', background: `linear-gradient(270deg, ${C.primary}, ${C.cyan})` }} />
        </div>;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- intro: the logo, then Telegram → Tragram → MT4/MT5
const Intro: React.FC<{ t: number }> = ({ t }) => {
  const l2 = LINES.find(l => l.n === 2)!, l3 = LINES.find(l => l.n === 3)!;
  const out = 1 - E.inOut(prog(t, l3.a - 0.4, l3.a + 0.4));
  if (out <= 0) return null;
  const logoUp = E.inOut(prog(t, l2.a - 0.6, l2.a + 0.4));
  return (
    <div style={{ position: 'absolute', left: 1100, top: 0, width: 800, height: 1080, opacity: out }}>
      <div style={{ position: 'absolute', left: 400, top: lerp(470, 300, logoUp), transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <LogoSymbol id="tour-intro" t={t - 0.2} width={lerp(230, 150, logoUp)} glow={0.6} />
        <Wordmark t={t - 1.1} width={lerp(330, 240, logoUp)} />
      </div>
      {/* Arabic: the row runs right to left, Telegram on the right (Flow mirrors x across the full width) */}
      <Flow t={t} x={1520} y={700} gap={215} size={96}
          appear={[l2.a - 0.2, l2.a + 0.3, l2.a + 0.8]} pulses={[[0, l2.a + 1.2, l2.a + 2.2], [1, l2.a + 2.4, l2.a + 3.4]]}
          lit={[l2.a + 0.4, l2.a + 2.2, l2.a + 3.4]} />
    </div>
  );
};

// ---------------------------------------------------------------- what happens when a signal arrives
const Card: React.FC<{ k: number; y: number; step: string; title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ k, y, step, title, icon, children }) => (
  <div style={{
    position: 'absolute', left: 1240, top: y, width: 560, padding: '22px 26px', borderRadius: 26, direction: 'rtl', fontFamily: AR_FONT,
    background: C.card, boxShadow: `${cardShadow}, inset 0 0 0 1px ${C.cardEdge}`, opacity: k, transform: `translateY(${40 * (1 - k)}px) scale(${0.96 + 0.04 * k})`,
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
      {icon}
      <div style={{ fontSize: 26, fontWeight: 700, color: C.ink, flex: 1 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 600, color: C.primaryHi, fontFamily: 'Aeonik, -apple-system, system-ui, sans-serif' }}>{step}</div>
    </div>
    {children}
  </div>
);

const SignalScene: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = SIGNAL;
  const vis = Math.min(E.out(prog(t, a - 0.3, a + 0.6)), 1 - E.inOut(prog(t, b - 0.2, b + 0.5)));
  if (vis <= 0) return null;
  const l38 = LINES.find(l => l.n === 38)!;
  const c1 = E.out(prog(t, a + 0.2, a + 0.9)), c2 = E.out(prog(t, a + 1.8, a + 2.5)), c3 = E.out(prog(t, l38.a + 0.2, l38.a + 0.9));
  const checks = ['الرمز', 'الاتجاه', 'الدخول', 'وقف الخسارة', 'الأهداف'];
  const skip = E.out(prog(t, lerp(l38.a, l38.b, 0.55), lerp(l38.a, l38.b, 0.55) + 0.6));
  const mono = 'Aeonik, -apple-system, system-ui, sans-serif';
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: vis }}>
      {/* the link between the cards, with a light running down it */}
      <div style={{ position: 'absolute', left: 1518, top: 250, width: 4, height: 560, borderRadius: 2, background: 'rgba(90,151,255,.18)' }} />
      {[[a + 1.2, a + 1.9], [l38.a - 0.4, l38.a + 0.3]].map(([p0, p1], i) => {
        const k = prog(t, p0, p1);
        return k > 0 && k < 1 ? <div key={i} style={{ position: 'absolute', left: 1510, top: lerp(260 + i * 270, 500 + i * 270, E.inOut(k)), width: 20, height: 20, borderRadius: 10, background: C.cyan, boxShadow: `0 0 24px ${C.cyan}` }} /> : null;
      })}
      <Card k={c1} y={120} step="01" title="Demo Forex Desk" icon={<TelegramIcon size={46} />}>
        <div style={{ direction: 'ltr', textAlign: 'left', fontFamily: mono, fontSize: 25, lineHeight: 1.5, color: '#D6E2F5', background: 'rgba(255,255,255,.05)', borderRadius: 16, padding: '12px 18px' }}>
          XAUUSD BUY 4060<br />SL 4050<br />TP 4090
        </div>
      </Card>
      <Card k={c2} y={420} step="02" title="تريجرام يقرأ ويتحقق" icon={<AppIcon size={46} />}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {checks.map((c, i) => {
            const k = E.out(prog(t, a + 2.4 + i * 0.35, a + 2.8 + i * 0.35));
            return <div key={c} style={{ fontSize: 22, fontWeight: 600, padding: '7px 14px', borderRadius: 14, color: k > 0.5 ? '#7BE3A6' : C.copy, background: `rgba(38,191,97,${0.16 * k})`, boxShadow: `inset 0 0 0 1px rgba(38,191,97,${0.45 * k})`, opacity: 0.4 + 0.6 * k }}>{c} {k > 0.5 ? '✓' : ''}</div>;
          })}
        </div>
        <div style={{ marginTop: 14, fontSize: 23, fontWeight: 600, color: C.copy, opacity: E.out(prog(t, a + 4.4, a + 5)) }}>تتم مطابقتها مع قواعدك</div>
      </Card>
      <Card k={c3} y={720} step="03" title="MT5" icon={<MTTile size={46} />}>
        <div style={{ fontSize: 25, fontWeight: 600, color: C.ink }}>أمر شراء XAUUSD · ‎0.01 لوت</div>
        <div style={{ marginTop: 8, fontSize: 22, color: '#7BE3A6', fontWeight: 600 }}>تمت مطابقة قواعدك ← أُرسلت الصفقة</div>
      </Card>
      <div style={{ position: 'absolute', left: 1240, top: 935, width: 560, direction: 'rtl', fontFamily: AR_FONT, fontSize: 23, fontWeight: 600, color: C.copy, opacity: skip, transform: `translateY(${16 * (1 - skip)}px)`, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ padding: '6px 14px', borderRadius: 12, background: 'rgba(255,255,255,.07)', color: '#C9D3E6' }}>لا تطابق قواعدك</span>
        <span>← يتم تخطّيها ولا تُرسَل أي صفقة</span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- end card
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const a = OUTRO_AT, last = LINES[LINES.length - 1];
  const k = E.out(prog(t, a - 0.2, a + 0.8));
  if (k <= 0) return null;
  const tag = E.out(prog(t, a + 1.2, a + 2));
  const stores = E.out(prog(t, a + 1.8, a + 2.6));
  const risk = E.out(prog(t, last.b + 0.2, last.b + 0.9));
  const pill: React.CSSProperties = { padding: '14px 30px', borderRadius: 18, background: 'rgba(255,255,255,.06)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.16)', fontSize: 30, fontWeight: 600, color: C.ink, fontFamily: 'Aeonik, -apple-system, system-ui, sans-serif' };
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: k, fontFamily: AR_FONT }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, transform: `translateY(${-40 - 20 * (1 - k)}px)` }}>
        <LogoSymbol id="tour-outro" t={t - (a - 0.1)} width={190} speed={1.3} glow={0.7} sweepAt={1.9} />
        <Wordmark t={t - (a + 0.5)} width={300} />
        <div style={{ direction: 'rtl', fontSize: 54, fontWeight: 700, color: C.ink, opacity: tag, transform: `translateY(${16 * (1 - tag)}px)`, marginTop: 6 }}>اربط. أتمِت. تداول بطريقتك.</div>
        <div style={{ display: 'flex', gap: 20, opacity: stores, transform: `translateY(${16 * (1 - stores)}px)` }}>
          <div style={pill}>App Store</div><div style={pill}>Google Play</div>
        </div>
        <div style={{ width: 1200, fontSize: 36, fontWeight: 500, lineHeight: 1.5, color: C.copy, marginTop: 10, display: 'flex', justifyContent: 'center' }}>
          <Caption t={t} line={last} center />
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', direction: 'rtl', fontSize: 27, fontWeight: 500, color: C.copy, opacity: risk }}>
        Tragram لا يقدّم توصيات ولا نصائح مالية، والتداول ينطوي على مخاطر.
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the film
export const TourAR: React.FC = () => {
  const t = useT();
  const ringOn = PHONE_ON.some(([p, q]) => t > p - 0.5 && t < q + 0.5) ? 1 : 0.55;
  const fadeIn = E.out(prog(t, 0, 0.8)), fadeOut = 1 - prog(t, DURATION - 0.6, DURATION);
  return (
    <LangContext.Provider value="ar">
      <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
        <Sprite />
        {/* the soundtrack (scripts/tour/audio-tour.mjs): --props='{"audio":"tour-mix.wav"}' with the voice,
            "tour-music.wav" without it, "" for none */}
        {AUDIO && <Html5Audio src={staticFile(`tour/audio/${AUDIO}`)} />}
        <Backdrop t={t} ringX={PHONE_X} ringY={PHONE_Y} ringOpacity={0.55 * ringOn} lineOpacity={0.35} glow={0.9} dark={0} pulses={[0.4, SIGNAL[0], OUTRO_AT]} dots={0.8} />
        <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
          <Intro t={t} />
          <PhoneLayer t={t} />
          <SignalScene t={t} />
          <TextPanel t={t} />
          <Progress t={t} />
          <Outro t={t} />
          {/* brand mark in the corner while the tour runs */}
          <div style={{ position: 'absolute', left: PANEL.left, top: 70, display: 'flex', alignItems: 'center', gap: 14, opacity: kf(t, [[2.6, 0], [3.4, 0.9], [OUTRO_AT - 0.4, 0.9], [OUTRO_AT + 0.2, 0]]) }}>
            <LogoSymbol id="tour-corner" t={99} width={44} />
            <Wordmark t={99} width={118} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </LangContext.Provider>
  );
};
