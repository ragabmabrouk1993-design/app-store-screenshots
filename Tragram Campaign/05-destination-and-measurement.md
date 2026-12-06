# 05 — Destination, journeys and measurement

## 1. Destination

**Primary destination: the app stores directly**, using the iOS App Store campaign link and the Google Play link with UTMs (§3).
- Why: the goal is installs plus activation inside the app. A website stop adds a step on mobile.
- The website (`tragram.app/ar`) is the fallback for desktop clicks and for Telegram posts that need a longer explanation.

### Arabic first-screen copy (for a landing section on `tragram.app/ar`, or for the store's promotional text)

> **نفّذ إشارات قنوات تيليجرام التي تختارها على MT4 و MT5، حسب قواعدك**
> Tragram يربط القنوات التي تتابعها بحسابك في MetaTrader، ويطبّق إعداداتك على كل إشارة: حجم العقد، الرموز المسموحة، الحدود اليومية، والتعادل. بدون VPS وبدون سكربتات.
> [حمّل من App Store] [حمّل من Google Play]
> ابدأ بحساب تجريبي لدى وسيطك.
> _التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال. Tragram أداة تنفيذ ولا يقدّم إشارات أو توصيات._

### FAQ (Arabic, from the verified claims in `01`)

**كيف أبدأ؟**
1. حمّل التطبيق وأنشئ حسابًا.
2. اربط حسابك على تيليجرام.
3. اربط حساب MT4 أو MT5 (يُفضّل حساب تجريبي أولًا).
4. اختر القنوات المسموح لها بالتنفيذ، وحدّد إعدادات كل قناة، ثم شغّلها.

_(Check the exact step order against the current app build before publishing.)_

**هل يدعم MT4 و MT5؟**
نعم، يعمل مع حسابات MT4 و MT5.

**هل ينسخ كل قنواتي على تيليجرام؟**
لا. أنت تختار القنوات المسموح لها بالتنفيذ، ولكل قناة إعداداتها.

**ما أنواع الإشارات المدعومة؟**
الإشارات النصية الواضحة التي تحتوي على الرمز والاتجاه وسعر الدخول، ويُفضّل أن تتضمن وقف الخسارة والأهداف. الإشارات غير الواضحة لا تُنفَّذ، وتظهر في السجل مع السبب.

_(The parser's exact coverage of formats, edits, images and multi-message signals is **not verified**. Confirm with the product team before publishing this answer.)_

**ما إعدادات المخاطر المتاحة؟**
- حجم العقد: عقد ثابت، أو مبلغ ثابت، أو نسبة من رأس المال.
- الرموز المسموحة.
- الحد الأقصى للصفقات يوميًا وللصفقات النشطة.
- سياسة الإشارات بدون وقف خسارة.
- مستويات الأهداف، والتعادل، ووقف الخسارة المتحرك.
- أمر معلّق عند سعر الدخول الأصلي إذا ابتعد السعر.

هذه أدوات تحكم في الدخول وحجم الصفقة، ولا تمنع الخسارة.

**هل أحتاج VPS؟**
لا.

**هل يمكنني إيقاف التنفيذ؟**
نعم، يمكنك إيقاف أي قناة في أي وقت. الإيقاف يمنع الصفقات الجديدة فقط ولا يغلق الصفقات المفتوحة.

**هل يقدّم Tragram إشارات أو توصيات؟**
لا. Tragram أداة تنفيذ فقط، وأنت من يختار القنوات.

**كم السعر؟**
التطبيق متاح للتحميل ويتضمن اشتراكات داخل التطبيق، والأسعار تظهر في المتجر حسب بلدك.
_(Store: "Free · In-App Purchases". The site still says "Free Basic"; align before publishing.)_

### Download links (both live as of 2026-12-06, `02` §5)

- **iOS:** `https://apps.apple.com/app/id6759307940`
- **Android:** `https://play.google.com/store/apps/details?id=com.tragram.app`

## 2. Click-to-install journeys

| Channel | Journey |
|---|---|
| FB Feed / Reels / Stories, iOS ad set | Ad → App Store product page (campaign link `ct=fb_…`) → install → open → signup |
| FB, Android ad set | Ad → Google Play (referrer UTMs) → install → open → signup |
| Telegram Ads | Sponsored message in a channel → **the Tragram Telegram channel or bot** (Telegram Ads can only link inside Telegram; see `02`) → pinned post with both store links (`ct=tg_ads_v#`) → store → install |
| Telegram sponsorship | Channel post (image + text + 2 links) → store directly (`ct=tg_sp_{channel}`) → install. Optional: referral code `/ref/{code}` on the web for desktop readers. |

## 3. Tracking link scheme

**Code format:** `{platform}_{placement}_{concept}_{version}`, lowercase, at most 40 characters (the App Store `ct` limit). Examples:
- `fb_feed_a1_v1`, `fb_story_a2_v1`, `fb_reels_a3_v1`
- `tg_ads_v1`…`tg_ads_v5`
- `tg_sp_{channelhandle}_{short|demo|long}`

| Destination | Template |
|---|---|
| iOS | `https://apps.apple.com/app/apple-store/id6759307940?pt={PT}&ct={code}&mt=8` |
| Android | `https://play.google.com/store/apps/details?id=com.tragram.app&referrer=utm_source%3D{source}%26utm_medium%3D{medium}%26utm_campaign%3Dtrg_launch_2612%26utm_content%3D{code}` |
| Web | `https://tragram.app/ar?utm_source={source}&utm_medium={medium}&utm_campaign=trg_launch_2612&utm_content={code}` |
| Referral (sponsorships) | `https://tragram.app/ref/{code}` → signup with `ref` (existing route). Confirm the backend accepts arbitrary partner codes. |

**Source and medium values:**
- Facebook: `facebook` / `paid_social`
- Telegram Ads: `telegram` / `paid_tg_ads`
- Sponsorships: `telegram` / `sponsorship`

**Facebook URL parameters field** (applied to the web link only; store links use the templates above):
```
utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}
```

**Placeholders to fill:**
- `{PT}`: the App Store Connect provider token. Find it in App Store Connect → App Analytics → Campaigns → Generate link.

**Not verified:** that Play Console shows the full UTM content in its acquisition report. Google reports UTM source and campaign; finer detail may need an MMP.

## 4. Measurement map

| Step | Event / source | Status |
|---|---|---|
| Ad impression / click | Meta Ads Manager; Telegram Ads dashboard; sponsorship: short-link clicks | ✅ Available in platforms |
| Store page view | App Store Connect (campaign `ct`); Play Console store listing acquisition | ✅ Available, with a 1–2 day delay and privacy thresholds |
| Install / first open | App Store Connect "App Units" by campaign; Play Console installers by UTM | ✅ Store-side. ⚠️ **Not sent back to Meta**, so optimizing for installs is impossible. **Needs Meta SDK or MMP.** |
| Signup | Mixpanel `signup_completed` | ✅ Event exists in the shared schema. ⚠️ **Install source is not attached to the user.** **Needs instrumentation:** read the Play install referrer (Android) and set a `campaign_code` user property; iOS needs the MMP or SKAdNetwork/AdAttributionKit. |
| Telegram connected | Mixpanel `telegram_connected` | ✅ Exists (confirm it fires in the current build) |
| MT4/MT5 connected | Mixpanel `mt_account_connected` | ✅ Exists (confirm) |
| First channel enabled / first execution | `channel_enabled`? `trade_executed`? | ❓ **Check the schema.** **Needs instrumentation** if missing. |
| Paid subscription | Mixpanel `purchase_completed`; App Store Connect and Play revenue | ⚠️ The App Store lists subscriptions (EGP/SAR prices) while the site says purchases are unavailable. **Confirm whether purchase is live.** The event exists. |

**Adjust:** not connected to this session and not found in the web code.
- If you use Adjust, create trackers per code (same names as §3).
- Swap the store links for Adjust links.
- Map the four events above as Adjust events, forwarded to Meta through Adjust's Meta partner module.
- This is the path to *App installs* and *App events* optimization.

### KPI definitions

- **CPI:** spend ÷ store-reported installs (by `ct`/UTM). Use it for the first-day signal only.
- **Activated user:** `signup_completed` + `telegram_connected` + `mt_account_connected` within 7 days of install.
- **Cost per activated user (CPAU):** spend ÷ activated users, by source. **This is the decision metric.**
  - Until install source is attached to users (instrumentation above), CPAU is estimated per platform: activated users in the period × each platform's share of installs.
  - Sponsorships can use their referral code (exact).
