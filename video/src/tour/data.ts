/* Tragram-Tour-AR timeline: the approved script (lines.json, 46 lines in 13 chapters), the app screens each line
   shows, and when everything happens. Times are in seconds. Chapters whose Arabic voice is already recorded
   (Maged Magdy, ElevenLabs) use the take's real length; the rest are estimated from the text at the same pace,
   so the silent preview runs about as long as the narrated film will. */
import LINES from './lines.json';

export const CHAPTERS = [
  'المقدمة', 'التحميل وشاشات التعريف', 'إنشاء الحساب', 'الشاشة الرئيسية', 'ربط حساب MT4 أو MT5', 'ربط تيليجرام',
  'القنوات', 'صفحة القناة', 'إعدادات القناة', 'ماذا يحدث عند وصول توصية', 'الإشعارات والأخبار', 'صفحة المزيد', 'الخاتمة',
];

// recorded takes (seconds): chapters 0, 1, 2 and 10
const RECORDED: Record<number, number> = { 0: 29.84, 1: 19.44, 2: 43.52, 10: 9.44 };
const RATE = 11.2;          // Arabic characters per second in the recorded takes
const LINE_PAD = 0.35;      // breath between lines in an estimated chapter
const CHAPTER_GAP = 1.7;    // the chapter title has the screen to itself before its first line
const INTRO_LEAD = 2.6;     // logo draw before the first line
const OUTRO_HOLD = 6.5;     // end card after the last line (the risk line stays at least 3 s)

// The screens are in Arabic, so the captions name each button as the Arabic screen labels it.
const LABELS: Array<[RegExp, string]> = [
  [/Get Started/g, '«ابدأ الآن»'], [/Register/g, '«إنشاء حساب»'], [/Sign Up/g, '«إنشاء الحساب»'],
  [/Confirm Code/g, '«تأكيد الكود»'], [/Enable Face ID/g, '«تفعيل Face ID»'], [/Skip/g, '«تخطي»'],
  [/Connect(?!\w)/g, '«اربط»'], [/Delete Order/g, '«حذف الأمر»'], [/Cancel Order/g, '«إلغاء الأمر»'],
  [/Delete account/g, '«حذف الحساب»'], [/Log Out/g, '«تسجيل الخروج»'], [/Contact Us/g, '«تواصل معنا»'],
  [/Live Chat/g, '«المحادثة المباشرة»'], [/قسم Other/g, 'قسم «أخرى»'], [/صفحة More/g, 'صفحة «المزيد»'],
  [/Save/g, '«حفظ»'], [/وزرّ Delete/g, 'وزرّ «حذف»'], [/(^|\s)Limit/g, '$1«معلّقة»'],
];
export const caption = (s: string) => LABELS.reduce((a, [re, v]) => a.replace(re, v), s);

export type Tap = [number, number, number];   // x, y in the English 440 x 956 screen, and when (0..1 of the shot)
export type Shot = { s: string; w?: number; tap?: Tap; scroll?: [number, number] };
export type Scene = 'intro' | 'phone' | 'signal' | 'outro';
type LineSpec = { scene: Scene; shots?: Shot[] };

const NEXT: Tap = [220, 878, 0.82];
const SPEC: Record<number, LineSpec> = {
  1: { scene: 'intro' }, 2: { scene: 'intro' }, 3: { scene: 'phone', shots: [{ s: 'Main' }] },
  4: { scene: 'phone', shots: [{ s: 'Main' }] },
  5: { scene: 'phone', shots: [{ s: 'Onboarding-1-Signals', tap: NEXT }, { s: 'Onboarding-2-Connect', tap: NEXT }, { s: 'Onboarding-3-Channels', tap: NEXT }, { s: 'Onboarding-4-Rules' }] },
  6: { scene: 'phone', shots: [{ s: 'Onboarding-4-Rules', tap: [220, 878, 0.6] }] },
  7: { scene: 'phone', shots: [{ s: 'Auth-Login', tap: [300, 608, 0.7] }] },
  8: { scene: 'phone', shots: [{ s: 'Auth-Register' }] },
  9: { scene: 'phone', shots: [{ s: 'Auth-CountryCode', w: 1.4 }, { s: 'Auth-Register' }] },
  10: { scene: 'phone', shots: [{ s: 'Auth-Register' }] },
  11: { scene: 'phone', shots: [{ s: 'Auth-Register', w: 0.6, tap: [220, 594, 0.6] }, { s: 'Auth-VerifyPhone', tap: [220, 587, 0.8] }] },
  12: { scene: 'phone', shots: [{ s: 'Auth-EnableFaceID', tap: [220, 772, 0.85] }] },
  13: { scene: 'phone', shots: [{ s: 'Home-SetupIncomplete' }] },
  14: { scene: 'phone', shots: [{ s: 'Home-SetupIncomplete' }] },
  15: { scene: 'phone', shots: [{ s: 'Home-AccountsSheet' }] },
  16: { scene: 'phone', shots: [{ s: 'Broker-ConnectMT' }, { s: 'Broker-ChooseServer' }, { s: 'Broker-ConnectMT', tap: [220, 528, 0.75] }] },
  17: { scene: 'phone', shots: [{ s: 'Home-AccountsSheet' }] },
  18: { scene: 'phone', shots: [{ s: 'Home-AccountsSheet' }] },
  19: { scene: 'phone', shots: [{ s: 'Telegram-Connect', tap: [220, 528, 0.8] }, { s: 'Telegram-Verify' }] },
  20: { scene: 'phone', shots: [{ s: 'Home-TelegramToast' }] },
  21: { scene: 'phone', shots: [{ s: 'Channels-Select', tap: [220, 830, 0.8] }] },
  22: { scene: 'phone', shots: [{ s: 'Channels-Connected-On' }] },
  23: { scene: 'phone', shots: [{ s: 'Channels-SwipeDelete' }, { s: 'Channels-DeleteSheet' }] },
  24: { scene: 'phone', shots: [{ s: 'Channel-Detail', scroll: [0, 353] }] },
  25: { scene: 'phone', shots: [{ s: 'Orders-Open-List' }, { s: 'Orders-Open-Details' }] },
  26: { scene: 'phone', shots: [{ s: 'Orders-Limit-CancelConfirm' }] },
  27: { scene: 'phone', shots: [{ s: 'Orders-Closed-Details' }] },
  28: { scene: 'phone', shots: [{ s: 'Channel-DeleteConfirm' }] },
  29: { scene: 'phone', shots: [{ s: 'Settings-Default', scroll: [0, 0] }] },
  30: { scene: 'phone', shots: [{ s: 'Symbols-Select' }] },
  31: { scene: 'phone', shots: [{ s: 'Settings-Default', scroll: [0, 280] }] },
  32: { scene: 'phone', shots: [{ s: 'Settings-FixedLot' }] },
  33: { scene: 'phone', shots: [{ s: 'Settings-SignalHandling' }] },
  34: { scene: 'phone', shots: [{ s: 'Settings-LimitOrder' }] },
  35: { scene: 'phone', shots: [{ s: 'Settings-BreakEvenTP' }, { s: 'Settings-TrailingPips' }, { s: 'Settings-SelectedTP' }] },
  36: { scene: 'phone', shots: [{ s: 'Settings-BeforeSave', tap: [220, 892, 0.6] }] },
  37: { scene: 'signal' }, 38: { scene: 'signal' },
  39: { scene: 'phone', shots: [{ s: 'Home-ClosedTrades', scroll: [0, 362] }] },
  40: { scene: 'phone', shots: [{ s: 'Notifications' }] },
  41: { scene: 'phone', shots: [{ s: 'News' }] },
  42: { scene: 'phone', shots: [{ s: 'More' }, { s: 'Profile' }, { s: 'More-LanguageSheet' }, { s: 'Biometric' }] },
  43: { scene: 'phone', shots: [{ s: 'More' }] },
  44: { scene: 'phone', shots: [{ s: 'Support-ContactUs' }, { s: 'Support-Chat' }] },
  45: { scene: 'phone', shots: [{ s: 'More' }] },
  46: { scene: 'outro' },
};

export type Line = { n: number; ch: number; text: string; a: number; b: number; scene: Scene; shots: Array<Shot & { a: number; b: number }> };
export type Chapter = { i: number; title: string; a: number; first: number; b: number };

const build = () => {
  const raw = LINES as Array<{ n: number; ch: number; text: string }>;
  const lines: Line[] = [], chapters: Chapter[] = [];
  let t = INTRO_LEAD;
  for (let c = 0; c < CHAPTERS.length; c++) {
    const ls = raw.filter(l => l.ch === c);
    const ca = c === 0 ? 0 : t;
    if (c > 0) t += CHAPTER_GAP;
    const first = t;
    const chars = ls.reduce((s, l) => s + l.text.length, 0);
    const total = RECORDED[c] ?? chars / RATE + LINE_PAD * ls.length;
    for (const l of ls) {
      const d = total * (l.text.length / chars);
      const spec = SPEC[l.n];
      const ws = (spec.shots || []).map(s => s.w ?? 1), W = ws.reduce((s, w) => s + w, 0);
      let sa = t;
      const shots = (spec.shots || []).map((s, k) => { const sb = sa + d * (ws[k] / W); const r = { ...s, a: sa, b: sb }; sa = sb; return r; });
      lines.push({ ...l, text: caption(l.text), a: t, b: t + d, scene: spec.scene, shots });
      t += d;
    }
    t += 0.5;
    chapters.push({ i: c, title: CHAPTERS[c], a: ca, first, b: t });
  }
  return { lines, chapters, duration: t + OUTRO_HOLD };
};

export const TOUR = build();
