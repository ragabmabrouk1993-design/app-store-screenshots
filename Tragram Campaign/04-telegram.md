# 04 — Telegram: official Telegram Ads and direct sponsorships

Internal notes are in English; public copy is in Arabic. **Nothing has been submitted, paid or sent.** Rules quoted from `02-policy-and-specs.md` §4.

## A. Official Telegram Ads (promote.telegram.org)

### Verified constraints
- **Ad text:** max **160 characters including spaces**. No line breaks, bullet points, lists, gimmicky caps or emoji. At most one in-text link, and it must match the button.
- **Destination:** **a Telegram channel or bot only** (`t.me/…` or `@…`). "Links to external sites are not allowed" (getting-started page). The guidelines page mentions website rules, but that path is not verified for a self-serve account, so **links to the App Store or Play cannot go in the ad**.
  - **Viable alternative:** ad → Tragram's own Telegram channel (or bot) → pinned post with store links.
- **Requirements for the destination channel or bot:**
  - a profile image and a complete description;
  - a post within the 2 weeks before review;
  - for a bot, it must respond on mobile and desktop.
- **Language:** the ad, the targeted channels and the destination must all be Arabic.
- **Banned content:** guaranteed returns, insider tips, "tips, odds, forecasts", superlatives such as "best", brand comparisons, and personal or financial-status questions. **The ad texts therefore use no questions**, unlike the Facebook hook.
- **Placement:** public channels with **1000+ subscribers**, chosen by link. Targeting can't be edited after creation.
- **Payment:** TON (Toncoin), with a minimum CPM of 0.1 TON. Unspent balance is **non-refundable**, and budgets can't be lowered.

### 5 ad variants (character counts checked with Python; all ≤160)

| # | Concept | Text (AR) | Chars |
|---|---|---|---|
| T1 | Away | إشارات قنوات تيليجرام التي تختارها تُنفَّذ على حسابك في MT4 أو MT5 حسب قواعدك: حجم العقد والرموز والحدود اليومية. Tragram أداة تنفيذ ولا يقدّم إشارات. | 150 |
| T2 | Manual | بدل نسخ الإشارة يدويًا من تيليجرام إلى MetaTrader، اربط القنوات التي تختارها بحساب MT4 أو MT5 وحدّد إعدادات كل قناة. التداول ينطوي على مخاطر. | 141 |
| T3 | Risk | حدّد إدارة المخاطر أولًا: حجم العقد، الرموز المسموحة، الحد اليومي للصفقات، ثم شغّل التنفيذ التلقائي لقنواتك على MT4 و MT5. التداول ينطوي على مخاطر. | 147 |
| T4 | Product | Tragram يربط قنوات إشارات التداول على تيليجرام بحسابك في MT4 أو MT5، ويطبّق قواعدك على كل إشارة. ابدأ بحساب تجريبي. أداة تنفيذ ولا يقدّم توصيات. | 144 |
| T5 | Control | تابع قنوات إشارات التداول، وخلّي Tragram ينفّذ الإشارات المؤهلة على MT4 أو MT5 وفق إعداداتك، مع إيقاف أي قناة في أي وقت. التداول ينطوي على مخاطر. | 145 |

- **Title field:** `Tragram`. **Button:** فتح القناة / View channel. **URL:** `t.me/{TragramChannel}`.
- **Placeholder:** the channel or bot is **not verified to exist**.
- **Ad names:** `tg_ads_v1`…`tg_ads_v5`. Use the same code in the `ct`/UTM of the pinned post's links, so installs can be traced back to the variant.
  - A channel post is shared by all five variants. For per-variant attribution, use **5 bot deep links** (`t.me/{Bot}?start=tg_ads_v1`) and have the bot reply with links carrying that code. This needs a bot; see the blockers in the README.

### Destination: Tragram channel (or bot)

**Channel description (≤255 characters):**
> Tragram: نفّذ إشارات قنوات تيليجرام التي تختارها على MT4 و MT5 حسب قواعدك. أداة تنفيذ، لا نقدّم إشارات أو توصيات. التداول ينطوي على مخاطر. الدعم: support@tragram.app

**Bot welcome message** (if a bot is used; `/start tg_ads_vN`):
```
أهلًا بك في Tragram 👋
Tragram يربط قنوات إشارات التداول التي تختارها على تيليجرام بحسابك في MT4 أو MT5، وينفّذ الإشارات المؤهلة حسب إعداداتك.

1️⃣ حمّل التطبيق:
iOS: {ios_link_with_ct}
Android: {play_link_with_utm}
2️⃣ اربط تيليجرام وحساب MT4/MT5 (ابدأ بحساب تجريبي)
3️⃣ اختر القنوات وحدّد حجم العقد والرموز والحدود

⚠️ التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Pinned post** (channel; image `creatives/A1-away_telegram-post_1280x720.png`):
```
📌 ابدأ مع Tragram

اختر قنوات إشارات التداول التي تتابعها، وحدّد قواعدك، وTragram يرسل الصفقات المؤهلة إلى حسابك في MT4 أو MT5.

• إعدادات منفصلة لكل قناة: حجم العقد، الرموز المسموحة، الحدود اليومية
• التعادل ووقف الخسارة المتحرك
• إيقاف أي قناة في أي وقت (لا يغلق الصفقات المفتوحة)
• بدون VPS

📲 App Store: {ios_link ct=tg_channel_pin}
📲 Google Play: {play_link utm_content=tg_channel_pin}

ابدأ بحساب تجريبي لدى وسيطك.
⚠️ التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Next step after the pinned post:**
- A second post with a 30-second screen recording of the setup (the A3 video works).
- Post at least every 7–10 days so the channel stays eligible for review.

### Channel shortlist (real channels, checked on t.me on 2026-12-06)

Counts are **copied as Telegram showed them on that date**. No other metrics (views, ER, audience country) were available: tgstat blocked automated access. **Ask each owner for audience data.**

| # | Channel | Subscribers | Last post | Why / flags |
|---|---|---|---|---|
| 1 | [@Twsiaat](https://t.me/s/Twsiaat) عراب الماركت | 17.3K | 2026-12-04 | Structured signals (SYMBOL SELL/TP/SL, risk %): the closest format match for Tragram |
| 2 | [@MahmoudEdelbi](https://t.me/s/MahmoudEdelbi) محمود إدلبي | 24.4K | 2026-12-06 | Gold; licensed advisory per bio; responsible-trading tone. Flag: promotes "free signals" groups |
| 3 | [@maryo4x](https://t.me/s/maryo4x) ماريو | 12.5K | 2026-12-06 | Egyptian audience, XAUUSD. **Check older posts:** a third-party snippet showed "صفقات مضمونة 100%" |
| 4 | [@hennawifx](https://t.me/s/hennawifx) HennawiFX | 20.7K | 2026-12-06 | Daily gold/FX analysis; no guarantee wording seen |
| 5 | [@forexaraby](https://t.me/s/forexaraby) الفوركس العربي | 10.6K | 2026-12-05 | Egyptian dialect, education. Flag: regional rep of a broker (ACY) |
| 6 | [@helmiforex](https://t.me/s/helmiforex) HelmiFX | 4.09K | 2026-11-30 | Audience already uses EAs and automation; sells paid signals off-platform |
| 7 | [@AhmedAlsheikhFX](https://t.me/s/AhmedAlsheikhFX) أسواق المال العالمية | 3.07K | 2026-12-04 | Reports and lessons; disclaims "ليست نتائج مضمونة". Flag: broker bonus promos |
| 8 | [@XIM4X](https://t.me/s/XIM4X) الفوركس للتنمية المالية | 11.9K | 2026-12-06 | Education plus some signals. Audience may be Iraq-heavy; ask for country data |
| 9 | [@ForexBreakingNews](https://t.me/s/ForexBreakingNews) اخبار الفوركس العاجلة | 369K | 2026-12-06 | Largest reach; news rather than signals, so it suits **Telegram Ads placement** better than a sponsorship |
| 10 | [@signalsmoza](https://t.me/signalsmoza) Signals by moza 🇦🇪 | 4,985 | not verifiable (no preview) | UAE; "for educational purposes" framing. Confirm activity with the owner |

**Checked and not recommended:**
- **@Dollar701:** binary options content.
- **@eldoctorfx:** "أفضل قناة / توصيات آمنة" claims.
- **@tawsyatFadiAbdoOnBitcoin:** crypto-heavy, with a broker referral.
- **@analyzer_omar1:** profit-stats marketing; inactive for more than a month.
- **@lokafree:** inactive since July; the owner says they don't do ads.

Full list with sources: `02` §6.

**Use the shortlist two ways:**
- (a) as the **placement list in Telegram Ads**, which needs no owner contact (the ad appears there and Telegram shares revenue with the owner);
- (b) as the **sponsorship outreach list**, with priority 1, 2, 4, 5, 6.

## B. Direct sponsorships (drafts; **not sent**)

Rules for every sponsored post:
- labelled إعلان / "ممول";
- the risk line included;
- no claim that the channel's signals are profitable;
- the channel must not imply that Tragram endorses its signals.

### Format 1: short sponsored post
```
#إعلان
لو بتتابع إشارات التداول على تيليجرام وبتنسخها يدويًا على MT4 أو MT5، جرّب Tragram: تختار القنوات، تحدد حجم العقد والرموز والحدود، والتطبيق ينفّذ الإشارات المؤهلة حسب قواعدك.
📲 iOS: {ios ct=tg_sp_{ch}_short}
📲 Android: {play utm_content=tg_sp_{ch}_short}
⚠️ التداول ينطوي على مخاطر. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

### Format 2: demo-led (with the 15–20 s video or the A3 image)
```
#إعلان
إزاي تربط قناة إشارات بحسابك على MT5 في دقائق 👇
1. حمّل Tragram واربط حساب تيليجرام
2. اربط حساب MT4 أو MT5 (ابدأ بحساب تجريبي)
3. اختار القناة وحدد: حجم العقد، الرموز المسموحة، الحد اليومي للصفقات
4. شغّل القناة، وتقدر توقفها في أي وقت
📲 {ios ct=tg_sp_{ch}_demo} | {play utm_content=tg_sp_{ch}_demo}
⚠️ التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات، ونتائج أي قناة لا تتعلق بالتطبيق.
```

### Format 3: longer introduction
```
#إعلان | تعرّف على Tragram
كتير مننا بيتابع قنوات إشارات على تيليجرام، والمشكلة دايمًا في التنفيذ: الإشارة تنزل وأنت مشغول، أو تنسخ السعر غلط، أو تنسى وقف الخسارة.
Tragram تطبيق بيربط القنوات اللي أنت تختارها بحسابك على MT4 أو MT5، وبيطبّق قواعدك قبل أي تنفيذ:
• حجم العقد: ثابت، مبلغ، أو نسبة من رأس المال
• الرموز المسموحة لكل قناة
• حد أقصى للصفقات يوميًا وللصفقات المفتوحة
• التعادل ووقف الخسارة المتحرك
• الإشارات غير الواضحة لا تُنفَّذ وتظهر في السجل مع السبب
مهم تعرف: Tragram أداة تنفيذ فقط، لا يبيع إشارات ولا يقدّم توصيات، والوسيط هو اللي بيقبل وينفّذ الأوامر. جرّبه الأول على حساب تجريبي.
📲 iOS: {ios ct=tg_sp_{ch}_long}
📲 Android: {play utm_content=tg_sp_{ch}_long}
⚠️ التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال.
```
Gulf variant for Format 3, first line:
> "كثير منا يتابع قنوات إشارات في تيليجرام، والمشكلة دايم في التنفيذ: تنزل الإشارة وإنت مشغول…"

### Outreach 1: paid placement quote plus audience data (Arabic; **send only after approval**)
```
السلام عليكم {اسم/القناة}،
معك {الاسم} من فريق Tragram، تطبيق يربط قنوات تيليجرام بحسابات MT4/MT5 وينفّذ الإشارات حسب إعدادات المستخدم (أداة تنفيذ، لا نقدّم إشارات).
مهتمين بمنشور ممول في قناتكم. ممكن تتكرم بإرسال:
1) سعر المنشور (ومدة بقائه، وهل يُثبّت)
2) متوسط المشاهدات لكل منشور خلال آخر 30 يوم
3) توزيع المتابعين حسب الدولة (مصر/الخليج) إن توفر
4) أقرب موعد متاح
المنشور سيكون موسومًا كإعلان ويتضمن تنبيه المخاطر، ولن يتضمن أي ادعاء عن أرباح أو نتائج.
شكرًا لك.
```

### Outreach 2: pilot partnership (Arabic; **send only after approval**)
```
السلام عليكم {اسم/القناة}،
في Tragram نبحث عن شراكة تجريبية مع عدد محدود من القنوات العربية.
الفكرة: منشور تعريفي + رابط/كود خاص بقناتكم ({code})، ونشارككم بعد 14 يوم عدد التثبيتات والحسابات المفعّلة من رابطكم.
نقترح {مبلغ ثابت تجريبي / أو نموذج آخر تقترحونه}، ونقدر نوفر لكم حساب للتجربة على حساب تجريبي قبل النشر.
شرطنا الوحيد: لا نربط Tragram بأرباح أو نتائج إشاراتكم، والمنشور يتضمن تنبيه المخاطر.
لو مهتم نرسل لك التفاصيل والمسودات.
```
Do not promise revenue share or affiliate commissions until the business confirms such a program exists.

### Per-channel tracking

| Channel | Code root | iOS `ct` / Play `utm_content` | Referral |
|---|---|---|---|
| @Twsiaat | `tg_sp_twsiaat` | `tg_sp_twsiaat_{short\|demo\|long}` | `/ref/twsiaat` |
| @MahmoudEdelbi | `tg_sp_edelbi` | `tg_sp_edelbi_{fmt}` | `/ref/edelbi` |
| @hennawifx | `tg_sp_hennawi` | `tg_sp_hennawi_{fmt}` | `/ref/hennawi` |
| @forexaraby | `tg_sp_fxaraby` | `tg_sp_fxaraby_{fmt}` | `/ref/fxaraby` |
| @helmiforex | `tg_sp_helmi` | `tg_sp_helmi_{fmt}` | `/ref/helmi` |
| (others as booked) | `tg_sp_{handle}` | … | … |

**Before using the referral codes:** confirm the backend accepts these codes (`/ref/[code]` exists in tragram-web) and reports signups by code.
