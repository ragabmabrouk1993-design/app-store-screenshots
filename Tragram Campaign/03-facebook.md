# 03 — Facebook campaign (Meta Ads Manager draft)

Internal instructions in English; everything users see is in Arabic. **Nothing has been created in Ads Manager**: no ad account was shared. This is the draft to enter, and it stays paused until you approve it.

## 1. Objective and conversion event

What tracking actually exists (see `05-destination-and-measurement.md`):
- **Not found:** a Meta Pixel on the website, a Meta SDK, or Adjust or another MMP. The mobile app code isn't available to check, so ask the developer.
- **Exists:** Mixpanel event names shared by the web and app (`signup_completed`, `telegram_connected`, `mt_account_connected`, `purchase_completed` and more).
- **Available without code:** App Store Connect campaign links and Google Play UTM acquisition reports.

**Launch choice: objective _Traffic_, performance goal _Maximize number of link clicks_, destination = the store link for each OS.**
- Why: with no Meta SDK or MMP sending installs back, Meta cannot optimize for installs or in-app events. Optimizing for clicks on a store link is the honest option.
- Installs and activation are measured outside Meta: App Store Connect, Play Console and Mixpanel.

**Switch to _App promotion → App installs_** (then **App events → `mt_account_connected`**) as soon as both are true:
- the app is registered in Meta (App Dashboard / Events Manager);
- the Meta SDK or Adjust is sending installs and events.

This switch is the single biggest efficiency gain available. See Q3 in the README.

## 2. Structure

| Level | Name | Settings |
|---|---|---|
| Campaign | `TRG_AR_FB_TRAFFIC_LAUNCH_2612` | Traffic · Ad set budgets (ABO) for a clean 7-day creative test · Special Ad Category: **Financial products and services, opted out of audience restrictions**. Outside the US/CA/EU the field must be sent and opting out is allowed (`02` §1). Opt in if Meta flags the ads. |
| Ad set 1 | `TRG_AR_FB_iOS_EG-GCC_21-55_FBonly` | Destination: App Store campaign link (`05` §3) · Devices: iOS only |
| Ad set 2 | `TRG_AR_FB_AND_EG-GCC_21-55_FBonly` | Destination: Google Play UTM link · Devices: Android only |
| Ads (both ad sets) | `A1-away_v1`, `A2-manual_v1`, `A3-risk_v1` | One ad per concept. Asset customization: 4:5 image for Feed, 9:16 image for Stories and Reels. Two primary texts per ad (text variations). Videos are added as `A1-away_vid_v1` etc. once recorded. |

Settings for both ad sets:
- **Locations:** Egypt, Saudi Arabia, United Arab Emirates, Kuwait, Qatar, Bahrain, Oman, as "people living in". Report by country with the Breakdown → Country view.
- **Age:** 21–55. Meta's minimum is 18; 21+ is a deliberate choice for a trading product. **Gender:** all. **Language:** Arabic (all).
- **Audience:** Advantage+ audience, with these suggestions:
  - interests: MetaTrader 4, MetaTrader, Foreign exchange market, Day trading, Telegram (software), Gold as an investment;
  - pick the closest matches Ads Manager offers, since interest names vary.
  - If the Special Ad Category is required, interest suggestions are limited: use broad targeting plus Arabic language.
- **Placements:** Manual: Facebook Feed, Facebook Reels, Facebook Stories only. Instagram, Audience Network and Messenger are off, as briefed.
- **Optimization and bid:** link clicks, highest volume.
- **Attribution:** default 1-day click.
- **Schedule:** start paused. Approval needed before publishing.

Placement copy limits (`02` §2):
- **Feed:** headline 27, primary text 50–150 recommended. The texts below run longer, so the first line must carry the hook ("See more" truncation).
- **Stories:** primary 125, headline 40.
- **Reels:** primary **40**, headline 55. Use Ads Manager's per-placement text customization with the short Reels primary texts below. Meta recommends no text on Reels images, so **video is the Reels creative** and the static is a fallback.
- **Reels primary text (≤40):**
  - A1 `قواعدك تنفّذ إشارات قنواتك على MT5` (34)
  - A2 `وداعًا للنسخ اليدوي إلى MT4/MT5` (31)
  - A3 `حدّد المخاطر ثم شغّل التنفيذ` (28)

Copy fields that apply to every ad:
- **CTA button:** "Download" / تنزيل.
- **Display link (Feed):** `tragram.app`.
- **URL parameters:** as in `05` §3.

## 3. Creative concepts

The statics are rendered in `creatives/` from the app's screens, which are rebuilt from the app's source with demo data. The signal message bubble in A1 and A2 is a **concept mock of a Telegram channel post**, not a Tragram screen. Every creative carries the risk line:

> التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال. Tragram أداة لتنفيذ إشارات القنوات التي تختارها وفق إعداداتك، ولا يقدّم إشارات أو توصيات.

---

### A1 — Missing a signal when away from the screen

**Primary text 1**
```
الإشارة وصلت وأنت بعيد عن الشاشة؟ ⏰
مع Tragram تختار قنوات إشارات التداول اللي تتابعها على تيليجرام، وتحدد قواعدك: حجم العقد، الرموز المسموحة، ووقف الخسارة.
وبعدها Tragram ينفّذ الإشارات المؤهلة على حسابك في MT4 أو MT5 حسب إعداداتك.
ابدأ بحساب تجريبي وجرّب بنفسك.
⚠️ التداول ينطوي على مخاطر وقد تخسر رأس مالك. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Primary text 2**
```
كم مرة فاتك دخول صفقة لأنك كنت مشغول؟
Tragram يربط قنوات تيليجرام اللي تختارها بحسابك على MT4 أو MT5، ويطبّق قواعدك على كل إشارة قبل التنفيذ.
ولو ابتعد السعر عن نقطة الدخول، تقدر تختار وضع أمر معلّق عند سعر الدخول الأصلي.
حمّل التطبيق من App Store أو Google Play.
⚠️ التداول ينطوي على مخاطر. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Headline:** Feed (≤27): `قواعدك على إشارات قنواتك` · Stories/Reels: `إشارات قنواتك تُنفَّذ حسب قواعدك` · **Description (Feed):** `MT4 و MT5 · iOS و Android` · **CTA:** تنزيل

**On-image text**
- **Headline:** الإشارة وصلت / وأنت **بعيد عن الشاشة؟**
- **Subline:** Tragram ينفّذ إشارات القنوات التي تختارها على حساب MT4/MT5 حسب قواعدك، حتى لو كنت بعيدًا عن الشاشة.
- **Footer:** the risk line.

**Static brief** (rendered as `creatives/A1-away_feed_1080x1350.png` and `A1-away_story-reels_1080x1920.png`)
- **Composition:** the brand row at the top, then the two-line headline with the second line in the blue gradient, then the subline.
- **Hero, a single flow centred under the text:** the channel's signal card (concept mock: "Aurum Gold Signals · XAUUSD BUY 4412.50 · SL 4405 · TP 4418") → blue arrow → the app's "تم تنفيذ الأمر" notification.
- **Feed:** three rule chips underneath (حجم العقد · الرموز المسموحة · الحدود اليومية).
- **Story:** the risk line under the flow, and the phone rising from the bottom showing Settings → "عند ابتعاد السعر".
- **Layout rules (all creatives):** nothing overlaps, and no screen with balances or P/L is shown. In Feed the disclaimer sits in its own bottom band; in Story it is a line inside the safe zone.
- **Background:** the alt set's dark navy with blue glow, dots and signal rings.
- **Safe zone (9:16):** text stays between 14% and 65% of the height.

**Video, 18 s, 9:16** (`A1-away_vid_v1`)

| Time | Visual | Screen recording instruction | Voice-over (AR) | Subtitle |
|---|---|---|---|---|
| 0–3 s | A hand puts the phone face down on a desk, or someone walks away from a laptop showing an MT5 chart | Live action or stock footage; no trading results visible | الإشارة نزلت… وأنت مش قدّام الشاشة؟ | الإشارة وصلت… وأنت بعيد عن الشاشة؟ |
| 3–7 s | A Telegram channel message arrives (XAUUSD BUY…) | Screen-record **a test channel you own** posting a demo signal. Never use a real provider's channel without permission. | قنواتك على تيليجرام بتبعت الإشارة | الإشارة تصل من القناة التي اخترتها |
| 7–12 s | In Tragram: Channel Settings scrolled through lot size, symbols and daily limit | Record the Tragram app → channel → الإعدادات, on a **demo** MT account. Show the setting names clearly. | Tragram يطبّق قواعدك: حجم العقد والرموز والحدود | قواعدك أنت: حجم العقد · الرموز · الحدود |
| 12–15 s | The "تم تنفيذ الأمر" notification, then the open position in the MT5 app | Record the real push notification and the MT5 app position **on the demo account** | ويرسل الصفقة المؤهلة لحسابك على MT4 أو MT5 | تُرسل الصفقة المؤهلة إلى حسابك |
| 15–18 s | End card: Tragram logo and wordmark (splash Lottie last frame), store badges, risk line | `splash/SplashAnimation.json` final 0.5 s plus static text | حمّل Tragram وابدأ بحساب تجريبي | حمّل Tragram · ابدأ بحساب تجريبي |

The end-card risk line stays on screen for at least 3 s:
> التداول ينطوي على مخاطر. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.

The voice-over above is written for Egyptian delivery; for a Gulf voice, see the alternate lines at the end of this file.

---

### A2 — Replacing manual copying from Telegram to MetaTrader

**Primary text 1**
```
كفاية نسخ يدوي من تيليجرام إلى MetaTrader ✋
بدل ما تفتح القناة، وتنسخ الرمز والسعر، وتكتب وقف الخسارة والأهداف بنفسك…
Tragram يقرأ الإشارة من القناة اللي اخترتها، ويرسلها كصفقة إلى حسابك على MT4 أو MT5 حسب إعداداتك. وأي إشارة يتم تخطيها تقدر تشوف سببها في السجل.
بدون VPS وبدون سكربتات.
⚠️ التداول ينطوي على مخاطر. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Primary text 2**
```
الرمز، الاتجاه، سعر الدخول، وقف الخسارة، الأهداف…
اللي كنت تكتبه يدويًا على MT4 أو MT5، Tragram يقرأه من رسالة القناة ويرسله لحسابك حسب قواعدك.
اختار القنوات، اضبط حجم العقد، وشغّل التنفيذ لما تكون جاهز.
⚠️ التداول ينطوي على مخاطر. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Headline:** Feed (≤27): `بدون نسخ يدوي إلى MT4/MT5` · Stories/Reels: `من تيليجرام إلى MT4/MT5 بدون نسخ يدوي` · **Description:** `اختار القنوات وحدد قواعدك` · **CTA:** تنزيل

**On-image text**
- **Headline:** كفاية نسخ يدوي / من **تيليجرام إلى MT4/MT5**
- **Subline:** اختر القناة، وحدّد إعداداتك، وTragram يقرأ الإشارة ويرسل الصفقة إلى حسابك.
- **Labels:** قبل (يدويًا): ~~نسخ الإشارة من القناة~~ · ~~فتح MT5 وإدخال الرمز والسعر~~ · ~~كتابة وقف الخسارة والأهداف~~ · مع Tragram.
- **Footer:** the risk line.

**Static brief** (`creatives/A2-manual_*`)
- A clean before/after comparison in two equal cards.
- **"يدويًا" (right, grey):** 3 numbered steps (تنسخ الإشارة · تفتح MT5 وتُدخل الرمز والسعر · تكتب وقف الخسارة والأهداف).
- **"مع Tragram" (left, blue glow):** 3 checked steps (تختار القناة مرة واحدة · تحدّد حجم العقد والرموز · الإشارة المؤهلة تُرسل لحسابك).
- **Feed:** chips MT4 · MT5 · بدون VPS · بدون سكربتات.
- **Story:** the phone at the bottom showing the "ربط تيليجرام" screen.

**Video, 17 s, 9:16** (`A2-manual_vid_v1`)

| Time | Visual | Screen recording instruction | Voice-over | Subtitle |
|---|---|---|---|---|
| 0–4 s | Split screen, fast: copy text in Telegram → open MT5 → type price, SL, TP | Screen-record the **manual** process on a demo MT5 account, sped up 2× | لسه بتنسخ الإشارات يدوي من تيليجرام لـ MT5؟ | لا زلت تنسخ الإشارات يدويًا؟ |
| 4–8 s | The Tragram channel list; tap a channel to enable it | Record Tragram → القنوات → toggle a **test** channel on | مع Tragram تختار القناة مرة واحدة | اختر القناة مرة واحدة |
| 8–12 s | Channel Settings: sizing mode and allowed symbols | Record the settings screen, with a slow scroll | وتحدد حجم العقد والرموز المسموحة | حدّد حجم العقد والرموز |
| 12–14 s | A signal in the test channel, then the Tragram notification | Real notification on the **demo** account | والإشارة المؤهلة تتنفّذ على حسابك حسب قواعدك | تُنفَّذ الإشارة المؤهلة حسب قواعدك |
| 14–17 s | End card, as A1 | | حمّل Tragram | حمّل Tragram · ابدأ بحساب تجريبي |

---

### A3 — Configuring risk before enabling automation

**Primary text 1**
```
قبل ما تشغّل التنفيذ التلقائي، حدّد قواعدك ⚙️
في Tragram كل قناة لها إعداداتها:
• حجم العقد: عقد ثابت، أو مبلغ ثابت، أو نسبة من رأس المال
• الرموز المسموحة لكل قناة
• حد أقصى للصفقات يوميًا وللصفقات المفتوحة
• التعادل ووقف الخسارة المتحرك
• التعامل مع الإشارات اللي بدون وقف خسارة
جرّبها على حساب تجريبي أولًا، وبعدها قرّر.
⚠️ هذه الإعدادات تتحكم في الدخول وحجم الصفقات ولا تمنع الخسارة. التداول ينطوي على مخاطر.
```

**Primary text 2**
```
التنفيذ التلقائي لا يعني أن تترك التحكم.
مع Tragram أنت تحدد: أي قناة تنفّذ، أي رموز، وبأي حجم عقد، وتقدر توقف أي قناة في أي وقت.
(إيقاف القناة يوقف الصفقات الجديدة فقط ولا يغلق صفقاتك المفتوحة.)
متاح على iOS و Android ويعمل مع MT4 و MT5.
⚠️ التداول ينطوي على مخاطر. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات.
```

**Headline:** Feed (≤27): `حدّد المخاطر قبل التنفيذ` · Stories/Reels: `حدّد المخاطر أولًا، ثم شغّل التنفيذ` · **Description:** `إعدادات منفصلة لكل قناة` · **CTA:** تنزيل

**On-image text**
- **Headline:** حدّد إدارة المخاطر أولًا / **ثم شغّل التنفيذ التلقائي**
- **Subline:** حجم العقد، الرموز المسموحة، الحد اليومي للصفقات، والتعادل… لكل قناة إعداداتها.
- **Chips:** the app's own setting names: حجم عقد ثابت (أو نسبة من رأس المال) · الحد الأقصى للصفقات يوميًا · تفعيل التعادل · وقف الخسارة المتحرك.
- **Footer:** the risk line.

**Static brief** (`creatives/A3-risk_*`)
- Four checked setting chips in a row under the text (حجم العقد · الرموز المسموحة · الحد اليومي للصفقات · التعادل ووقف الخسارة المتحرك).
- Below them, an upright phone showing the app's Arabic Channel Settings at "المخاطر وحجم المركز". Nothing overlaps the phone.

**Video, 20 s, 9:16** (`A3-risk_vid_v1`)

| Time | Visual | Screen recording instruction | Voice-over | Subtitle |
|---|---|---|---|---|
| 0–3 s | A finger hovers over an "enable" toggle and stops | Tragram channel row with its toggle (test channel) | قبل ما تشغّل التنفيذ التلقائي… | قبل التشغيل… |
| 3–8 s | Sizing: fixed lot → fixed amount → equity % | Record المخاطر وحجم المركز, tapping each option | اختار طريقة حجم العقد | اختر طريقة حجم العقد |
| 8–12 s | Allowed symbols; max trades per day | Record الرموز المسموحة + حدود التداول | وحدد الرموز وعدد الصفقات في اليوم | حدّد الرموز وعدد الصفقات |
| 12–16 s | Break-even and trailing stop toggles | Record التعادل + وقف الخسارة المتحرك | وفعّل التعادل ووقف الخسارة المتحرك لو حابب | التعادل · وقف الخسارة المتحرك |
| 16–20 s | Toggle on, then the end card | Turn the channel on; cut to the end card | بعدها شغّل القناة… وتقدر توقفها في أي وقت | شغّل القناة · وأوقفها في أي وقت |

## 4. Production specs for the videos

- **Format:** 1080 × 1920, H.264, 30 fps, 15–20 s, captions burned in.
  - Keep subtitles inside the middle area: no text in the top 14% or the bottom 35% for Reels, pending Meta's current safe-zone page in `02`.
  - Also upload an SRT file for Feed.
- **Recording device:** a recent iPhone or Android phone with Do Not Disturb on and the status bar clean (9:41 if possible). Use the **demo** broker account and a **test Telegram channel you control**.
  - Never show real balances or real P/L.
  - Blur account numbers and broker server names.
- **Voice-over:**
  - Use a neutral Egyptian or Gulf Arabic voice. The lines above are written in light Egyptian; Gulf alternates are below.
  - Pace: about 2.2 words per second.
  - Music: royalty-free, low under the voice.
  - TTS is possible (for example ElevenLabs, which is connected), but **only after you approve the voice and the credit spend**.
- **End card (3 s):**
  - Logo and wordmark from the `splash/` Lottie last frame.
  - "حمّل Tragram" with the App Store and Google Play badges. Use the official badge artwork from Apple and Google; it is not included here.
  - The risk line.

### Gulf voice-over alternates (same subtitles)

- **A1:** "وصلت الإشارة… وإنت بعيد عن الشاشة؟" / "قنواتك في تيليجرام ترسل الإشارة" / "Tragram يطبّق قواعدك: حجم العقد والرموز والحدود" / "ويرسل الصفقة المؤهلة لحسابك في MT4 أو MT5" / "حمّل Tragram وابدأ بحساب تجريبي"
- **A2:** "للحين تنسخ الإشارات يدوي من تيليجرام لـ MT5؟" / "مع Tragram تختار القناة مرّة وحدة" / "وتحدد حجم العقد والرموز المسموحة" / "والإشارة المؤهلة تتنفّذ على حسابك حسب قواعدك"
- **A3:** "قبل لا تشغّل التنفيذ التلقائي…" / "اختر طريقة حجم العقد" / "وحدد الرموز وعدد الصفقات باليوم" / "وفعّل التعادل ووقف الخسارة المتحرك إذا تبي" / "بعدها شغّل القناة… وتقدر توقفها أي وقت"
