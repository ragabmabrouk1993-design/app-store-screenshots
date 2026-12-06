# 02 — Policy and placement specs (verified 2026-12-06)

The fact-finding below was gathered by a separate cloud session with web access to Meta, Telegram, tragram.app and the stores. Every fact links its source; **NOT VERIFIED** marks gaps.

## What this changes in the campaign

| Finding | Impact |
|---|---|
| **Meta prohibits ads promoting CFD trading.** Retail MT4/MT5 gold and FX is usually CFD. | Ads promote **software for executing signals from channels the user chooses**, never trading, an instrument, a broker or returns. XAUUSD shows only inside the concept signal card and the in-app notification (product UI). The second A2 primary text was rewritten without a trade line. If a reviewer reads the gold signal card as promoting trading, lead with A3, which shows only settings and no instrument. |
| **Meta may require financial-services authorization** ("investment products"). It is not stated for Egypt or the Gulf. | Run a **pre-check**: submit one ad in review before spending. If Meta asks for authorization, Tragram F.Z.C needs the relevant licence. Don't try to work around it. **Blocking question Q1.** |
| **Special Ad Category "Financial products and services":** outside the US/CA/EU the field must be sent, and the advertiser can opt in or out. | Opt **out** of audience restrictions (keeps the 21–55 age range and interest suggestions). Opt in if Meta flags the ads. |
| FB Feed headline 27 characters, primary text 50–150 recommended. Stories primary text 125, headline 40. **Reels primary text 40, headline 55**, and Meta "recommend[s] that you don't add text on images" for Reels. | Feed headlines shortened to ≤27 (`03`). Stories and Reels get the longer headline. **Video is the preferred Reels creative**; the static is a fallback. |
| Stories safe zone: 14% top, 35% bottom, 6% sides. | The story creatives already keep text between 14% and 65%. |
| **Telegram Ads:** 160 characters, no line breaks or emoji, destination limited to a **channel or bot**, channels with 1000+ subscribers, paid in TON (min CPM 0.1 TON), non-refundable. | `04` follows this. **A Tragram channel or bot is required**, and its existence is not verified (Q4). |
| **App Store shows subscriptions:** Basic EGP 1,499.99/mo, Pro 2,499.99, Max 4,999.99 (SAR 129.99/199.99/399.99). The site says "Free Basic, purchases unavailable". | **No "free" or price claims in ads.** The paid funnel step may already be live (Q2). |
| **The iOS listing is English-only**, while the ads show the Arabic app UI. | If the app has no Arabic UI on iOS, the Arabic screens in the creatives are misleading. **Blocking question Q3.** |
| Store text says "review signals manually **or** configure rules to automatically execute". The site FAQ says there is no manual approval per signal. | The ads only say "executes eligible signals according to your rules", which is true in both. Ask the product team to align the listing (Q6). |
| Google Play: 10+ downloads, no rating. App Store: not enough ratings. | No social-proof claims available. |

---

Pages read on **2026-12-06 (UTC)** with curl from a cloud container. Each fact gives the URL it came from. **NOT VERIFIED** means the page did not load, or loaded but did not say. Nothing here is from memory, and this is not legal advice.

---

## 0. Key findings for planning

1. **Meta prohibits CFD ads.** "Ads can't … Promote Contract for Difference trading" ([Meta financial policy](https://transparency.meta.com/policies/ad-standards/restricted-goods-services/financial-services/)). Retail MT4/MT5 forex and gold trading is often CFD-based. Ad copy and creatives should present Tragram as signal-management and automation software. They should not promote trading CFDs or any instrument.
2. **Meta can require a licence for financial ads.** The policy says "Advertisers may be required to be licensed in the country they are targeting…", and "Investment products and opportunities" is on the list of products that may need a licence. The page does **not** list which countries require one. Requirements for Egypt and the Gulf are **NOT VERIFIED**.
3. **The Special Ad Category "Financial products and services" is mandatory only for the US.** For advertisers outside the US targeting outside the US, Canada and Europe, it is opt-in or opt-out.
4. **Telegram self-serve ads must link to a Telegram channel or bot.** The getting-started page says external links are not allowed and the minimum CPM is 0.1 Toncoin. The guidelines page does mention website destinations, so the two pages differ (see §4).
5. **The store listings and the website describe execution differently.** The store text says "review signals manually or configure rules to automatically execute". The website FAQ says there is **no** manual approval step per signal. Ad claims should be aligned with one of these before launch.

---

## 1. Meta ads policy

### Financial and insurance products and services
Source: https://transparency.meta.com/policies/ad-standards/restricted-goods-services/financial-services/ (the newest change-log entry shown is Oct 29, 2026)
- "Ads promoting credit cards, loans or insurance services must be targeted to people 18 years or older."
- "Advertisers promoting financial products and services are required to verify their business and/or individual identity and demonstrate they are authorized by the relevant regulatory authorities where this is a requirement; and any such authorization may be subject to review by Meta. Advertisers are also required to comply with disclosure requirements set by law."
- "Advertisers may be required to be licensed in the country they are targeting if they wish to run ads for financial products or services."
- Products that may require a licence, quoted as listed: Insurance products; Mortgages; Loans; **Investment products and opportunities**; Credit card applications.
- **Prohibited ("Ads can't"):** Binary Options; **Contract for Difference trading**; Initial Coin Offerings; Penny Auctions; Payday Loans; Paycheck Advances; Bail Bonds; Short-term Loans of 90 days or less.
- Ads must not directly request personally identifiable or financial information.
- The **US only** has extra restrictions on investment products, including in educational content, unless the advertiser is an accredited brokerage or licensed financial advisor verified through Meta.
- **Allowed without authorization:** brand ads for banks or insurers; news articles; education on loans; "Ads that only mention a financial service or product without the ability to obtain or connect with that product/service".
- **Country list (Egypt, Saudi Arabia, UAE, Kuwait, Qatar, Bahrain, Oman):** NOT VERIFIED. The page links to a Business Help Center article for the authorization process. Help Center articles render with JavaScript and the authorization article was not found.

### Income and profit claims / deceptive practices
Source: https://transparency.meta.com/policies/ad-standards/deceptive-content/prohibited-commercial-practices/
- "Our terms and policies prohibit content and behavior that employ prohibited commercial practices - such as deceptive pricing, unauthorized endorsements, and **guaranteed investment returns** - to mislead users…"
- The policy text read does not include a more detailed rule on income or profit claims. NOT VERIFIED beyond the quote above.

### Crypto
Source: https://transparency.meta.com/policies/ad-standards/restricted-goods-services/cryptocurrency-products-and-services/
- Ads for crypto trading platforms, software, and services that enable monetisation, reselling, swapping or staking need **prior written permission** and a recognised licence. Advertisers apply through Authorizations and Verifications in Meta Business Suite.
- No permission is needed for "Events, education or news related to cryptocurrency… as long they don't offer cryptocurrency products or services".
- **UAE** licences accepted: ADGM FSRA; Central Bank of the UAE (Stored Value Facility); DIFC DFSA (Investment Tokens); Virtual Asset Regulatory Authority (FMP licence). The list read has **no entry** for Egypt, Saudi Arabia, Kuwait, Qatar, Bahrain or Oman.
- Relevance: Tragram is not a crypto product. Creatives should avoid crypto pairs if this rule is to stay out of scope.

### Special Ad Category "Financial products and services"
Sources: https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/special-ad-category and https://www.facebook.com/business/help/510724041294968
- The category was introduced in October 2024 and replaces "Credit". Examples given: "insurance, bank accounts, **investment services** and payment services" (help/510724041294968).
- **Mandatory** "for advertisers based in the United States or reaching audiences in the United States". The help page gives Jan 21, 2025 as the start date and the developer page gives Jan 14, 2025.
- "Businesses outside the U.S. and reaching audiences outside the U.S., Canada, and Europe … must also pass the Special Ad Category field, but **can choose to opt-in or opt-out** of audience restrictions." This applies to Egypt and the Gulf (developer doc).
- **Limits when the category is used:** age generally fixed to 18–65+; all genders; minimum location radius; no Saved Audiences; no Lookalike Audiences; certain interest inclusions removed; no location, detailed-targeting or interest exclusions. Custom Audience inclusion and exclusion and Advantage+ Audience remain available (developer doc, "Tune for category" table).

### Minimum age
- Minimum targetable age is **13** in general ([targeting restrictions](https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/reference/targeting-restrictions.md)).
- Ads for credit cards, loans or insurance must target **18+** (financial policy).
- Special Ad Category audiences are fixed to 18–65+ (developer doc).
- A specific minimum age for trading or investment ads in Egypt or the Gulf: NOT VERIFIED.

---

## 2. Meta placement specs
Source pages are under `https://www.facebook.com/business/ads-guide/update/…`. The older `/ads-guide/image/facebook-feed` style URLs redirect there. The Facebook Reels pages are `…/facebook-facebook-reels`; `…/facebook-reels` and `…/facebook-stories` return 404.

| Placement | Ratio | Recommended resolution | File types | Max file size | Duration | Primary text | Headline | Other |
|---|---|---|---|---|---|---|---|---|
| FB Feed image ([link](https://www.facebook.com/business/ads-guide/update/image/facebook-feed)) | 4:5 | 1440×1800 | JPG, PNG | 30MB | – | 50–150 chars | 27 chars | Min width 600px; min height 750px at 4:5; ratio tolerance 3% |
| FB Feed video ([link](https://www.facebook.com/business/ads-guide/update/video/facebook-feed)) | 4:5 | 1440×1800 | MP4, MOV, GIF | 4GB | 1 s – 241 min | 50–150 chars | 27 chars | H.264, AAC 128kbps+; min 120×120px; captions and sound recommended |
| FB Stories image ([link](https://www.facebook.com/business/ads-guide/update/image/facebook-story)) | 9:16 | 1440×2560 | JPG, PNG | 30MB | – | 125 chars | 40 chars | Min width 500px; tolerance 1%; **safe zone: keep ~14% top, 35% bottom, 6% each side free of text and logos** |
| FB Stories video ([link](https://www.facebook.com/business/ads-guide/update/video/facebook-story)) | 9:16 | 1440×2560 | MP4, MOV, GIF | 4GB | 1 s – 3 min | 125 chars | 40 chars | Min width 250px; tolerance 1%; same 14/35/6% safe zone |
| FB Reels image ([link](https://www.facebook.com/business/ads-guide/update/image/facebook-facebook-reels)) | 9:16 | 1440×2560 | JPG, PNG | 30MB | – | 40 chars | 55 chars | Min 600×600px; tolerance 3%; "recommend that you don't add text on images" |
| FB Reels video ([link](https://www.facebook.com/business/ads-guide/update/video/facebook-facebook-reels)) | 9:16 recommended | 1440×2560 | MP4, MOV, GIF | 4GB | "No maximum limit" | 40 chars | 55 chars | Sound "strongly recommended"; no auto-captioning support |
| Ads on FB Reels (overlay) video ([link](https://www.facebook.com/business/ads-guide/update/video/facebook-facebook-reels-overlay)) | 1:1 | 1440×1440 | MP4, MOV | 4GB | 4–15 s | 60 chars | – | Overlay ad shown on Reels |

- **FB Reels safe zone:** the Facebook Reels spec page does not give percentages; it links to "About text overlays and safe zones for ads in Stories and Reels" (not read). NOT VERIFIED for FB Reels. For reference, the Instagram Reels pages give the same 14% top / 35% bottom / 6% sides ([IG Reels video](https://www.facebook.com/business/ads-guide/update/video/instagram-reels)).
- The calls to action listed on the spec pages include **Download**, Learn more, Sign up, Subscribe and Send message. Availability "may depend on your industry".

---

## 3. Meta app promotion
- **App registration:** "To get the most out of your app ads, you will want to register your app with Meta, and connect your app to your business manager and your ad account." ([App Ads overview](https://developers.facebook.com/documentation/app-ads/overview))
- **Objectives other than App Installs** need one of: the Meta Business SDK, the Conversions API, or a "Partner Integration with Meta" ([overview](https://developers.facebook.com/documentation/app-ads/overview)). The partner page (https://www.facebook.com/business/help/251324098890446) was not read, so whether Adjust specifically qualifies is **NOT VERIFIED**.
- **Optimization:** "When you first complete app setup, you can only optimize delivery of your ads for `LINK_CLICK`… we recommend that you add more events so you can also optimize your ad for installs or other actions such as purchases or D2 or D7 retention." With App Events, the usable objectives are `APP_INSTALLS`, `TRAFFIC` and `CONVERSIONS` ([Get Started](https://developers.facebook.com/documentation/app-ads/get-started)).
- **App Events:** need the Facebook SDK (Android/iOS), installed with code or with the codeless setup tool. The SDK auto-logs installs, sessions and in-app purchases. Limit of 1,000 distinct event names ([App Events overview](https://developers.facebook.com/documentation/app-events/overview)).
- **iOS:** "You can use Aggregated Event Measurement (AEM) for iOS apps to measure app events from iOS 14.5+ users who have opted out of app tracking… by using the Facebook SDK for iOS". This requires iOS Universal Links support ([AEM](https://developers.facebook.com/documentation/app-events/guides/aggregated-event-measurement)).
- **SKAdNetwork** for Meta app-install ads: the only page found covered Audience Network, so this is NOT VERIFIED.
- **Web-only tracking:** the Meta Pixel "allows you to track visitor activity on your website… Tracked conversions appear in the Ads Manager" ([Meta Pixel](https://developers.facebook.com/documentation/meta-pixel)). Without the SDK or an MMP, only link-click optimization to the store is documented ([Get Started](https://developers.facebook.com/documentation/app-ads/get-started)). A traffic campaign to tragram.app with the Pixel is the documented web option.

---

## 4. Telegram Ads
Sources:
- P1 https://promote.telegram.org/ (= https://ads.telegram.org/)
- P2 https://promote.telegram.org/guidelines
- P3 https://ads.telegram.org/getting-started
- P4 https://promote.telegram.org/tos
- P5 https://core.telegram.org/api/sponsored-messages
- P6 https://telegram.org/blog/monetization-for-channels (March 31, 2024)

**Format**
- "The maximum length of the ad text is 160 characters including spaces." Each ad is ad text plus a button that opens the link (P2 §1). The ad also has a Title field (P3).
- Not allowed: line breaks, bullet points, numbered lists, gimmicky capitalisation or emoji, or more than one link in the text. One optional in-text link (`@link`, `t.me/link`) must go to the same destination as the button (P2 §2–3).
- Media: the client API supports optional photo or video media on sponsored messages (P5). Whether the self-serve platform lets advertisers upload media is **NOT VERIFIED**.

**Destinations**
- P3: "All links included in the Text and URL field must link to a **channel or bot** on Telegram, using the format t.me/link or @link. **Links to external sites are not allowed.**"
- P2 also sets rules for websites ("Inactive, expired and inaccessible websites are not allowed", plus no auto-redirects). P5 refers to "a sponsored website". Website destinations may therefore exist outside the self-serve TON flow; **NOT VERIFIED** for this account type.
- Mini Apps and App Store links as destinations: NOT VERIFIED.
- Promoted channels and bots must have a profile image and a complete description. Channels need a post within the 2 weeks before review. Bots must respond properly on mobile and desktop (P2 §4).
- **Language:** "The language of the targeted channel should match the language of the ad and of the destination." (P2 §4.7)

**Finance-related rules** (P2 §5)
- §5.7 prohibits "Get-rich-quick offers… offers of investment with guaranteed return, claims on providing insider tips on investments" and "Concealing… fees, terms". Terms of paid products "must be explicit and easy to understand".
- §5.4 prohibits clickbait, "Exaggerated comparisons and absolute claims… 'highest incomes', 'best company'", and comparisons with other brands. It also prohibits highlighting financial status or asking personal questions, with the example "Do you like channels about finance?".
- §5.6 prohibits gambling, including "Tips, odds, forecasts".
- There is no separate trading, forex or crypto section in the guidelines. Ads must also comply with Apple App Store and Google Play rules "as may be applicable" (P4 §2.1).

**Targeting**
- Ads run "in public one-to-many channels with **1000+ subscribers**". Advertisers pick channels by link, for example t.me/durov. Targeting parameters can't be changed after the ad is created (P3).
- P2 §4.8 mentions search keywords. P4 §1.18 lists placements in channels, groups and games.
- Country, language or topic targeting, and availability for Egypt and the Gulf: **NOT VERIFIED** (not stated on the pages read).

**Payment and budget**
- P1: "You can pay for your ad with **Gram** — a cryptocurrency Telegram uses…"
- P3 and P6 name **Toncoin**. P3: "The minimum CPM for a sponsored message is **0.1 Toncoin**." P6: "budgets as low as a handful of Toncoins".
- Telegram may change the minimum CPM (P4 §3.2(f)).
- Unspent balance "cannot be withdrawn… or refunded" (P4 §4.3).
- Ad budgets can't be decreased; the workaround is to delete the ad and create a similar one (P3).
- Fixed minimum deposit: NOT VERIFIED.

**Account and review**
- Log in with an existing Telegram account (phone number), as a Personal Account or an Organization tied to a channel or group the user owns (P3).
- Ad statuses include **In Review**: "Our team is currently checking the ad content before it can be displayed." Declined ads link to the reason (P3).
- Telegram "shall not be bound by any time frames in conducting a review" (P4 §3.2(a)).
- Edits apply within 15–60 minutes (P4).
- 50% of ad revenue goes to the channel owners (P1, P6).

---

## 5. Tragram listings

| Item | Finding | Source |
|---|---|---|
| Website title | "Tragram: Telegram signals, your trading rules" (EN); "Tragram: إشارات تيليجرام وفق قواعدك" (AR) | tragram.app, tragram.app/ar |
| Website positioning | "Choose your Telegram channels, set your trading rules, and let Tragram send matching trades to your MT4/MT5 account. Pause new trades whenever you need to." | https://tragram.app/ |
| Setup steps (site) | Choose Telegram channels → connect MT4 or MT5 account → set allowed symbols, lot size, trade limits → pause new trades when needed | https://tragram.app/ |
| Site FAQ | No manual approval step per signal. Pausing doesn't close open trades. "Does not sell signals or provide trading advice." Supports MT4 and MT5. "Your broker decides whether the orders are accepted and filled." | https://tragram.app/ |
| Location (site) | "Ajman, UAE" | https://tragram.app/ |
| Site pricing | Monthly/Yearly toggle shown; prices not in static HTML → **NOT VERIFIED** | https://tragram.app/ |
| Profit or speed claims | None found on site or stores. Break-even and trailing stop are not mentioned on the pages read (NOT VERIFIED). | all |
| Specific brokers named | None found (NOT VERIFIED) | all |
| App Store name | "Tragram", category Finance, "Only for iPhone", "Free · In-App Purchases", Age 16+, English only, 76.8 MB, requires iOS 16.4+ | https://apps.apple.com/eg/app/tragram/id6759307940 |
| App Store provider | "Tragram F.Z.C"; developer "Tragram" | same |
| App Store version | 1.0.08 (datetime 2026-12-01); first version 1.0.0 dated "2 Sept" | same |
| App Store ratings | "This app has not received enough ratings or reviews to display an overview." | EG, SA and US pages |
| App Store disclaimer | "Tragram does not provide trading signals or financial advice. Trading involves risk, and users are responsible for their own trading decisions and settings." | EG/US |
| App Store description | "You can review signals manually or configure rules to automatically execute eligible signals…" | EG/US |
| IAP Egypt | Basic EGP 1,499.99/mo, 14,999.99/yr; Pro EGP 2,499.99/mo, 24,999.99/yr; Max EGP 4,999.99/mo, 49,999.99/yr | /eg/ |
| IAP Saudi | Basic SAR 129.99/mo, 1,299.99/yr; Pro SAR 199.99/mo, 1,999.99/yr; Max SAR 399.99/mo, 3,999.99/yr | https://apps.apple.com/sa/app/tragram/id6759307940 |
| IAP US | Basic $29.99/mo, $299.99/yr; Pro $49.99/mo, $499.99/yr; Max $89.99/mo, $899.99/yr | https://apps.apple.com/us/app/tragram/id6759307940 |
| Free trial | The site code contains a "Free trial" status string. Trial length is not stated on store pages → **NOT VERIFIED** | tragram.app |
| App privacy (Apple) | "Data Not Collected" (developer-declared) | /eg/ |
| Google Play | "Tragram", developer "Tragram F.Z.C", In-app purchases, "Rated for 3+", **10+ downloads**, updated **Dec 1, 2026**, category Finance. Short description: "Connect Telegram signals to MT4/MT5 with custom review and execution rules." Arabic description available (تراجرام). No rating score shown. | https://play.google.com/store/apps/details?id=com.tragram.app&hl=en&gl=EG and &hl=ar |
| Play developer contact | support@tragram.app; Ajman Free Zone, UAE; Egyptian (+20) phone number | same |

Things to note before writing ads:
- Age rating is 16+ on iOS and 3+ on Google Play.
- The iOS app is English-only while the ads will be in Arabic.
- The website and store describe manual review differently (see §0).

---

## 6. Telegram channel shortlist (Arabic, forex/gold)

**Method.** tgstat.com (`/ar`, `/ar/economics`, search) returned **403 "Just a moment…"**, a Cloudflare bot check, to both curl and headless Chromium. No tgstat numbers were collected. Candidate channels were found by web search and **verified on `https://t.me/s/<username>`**. Subscriber counts are copied as Telegram shows them, read on **2026-12-06**. "Last post" is the newest timestamp on the preview page.

- Telegram Ads only run in channels with 1000+ subscribers (P3).
- "Contact" lists a handle from the channel bio. No channel had a contact explicitly labelled for advertising.

| # | Channel | Subscribers (t.me) | Last post seen | Content | Contact in bio | Fit notes and flags |
|---|---|---|---|---|---|---|
| 1 | [@MahmoudEdelbi](https://t.me/s/MahmoudEdelbi) أسواق الذهب و المال مع محمود إدلبي | 24.4K | 2026-12-06 | Gold and market analysis, daily summaries, education campaign on losses and money management; mentions a VIP group | @MahmoudEdelbi | Large and active; gold-focused. Bio states "Edelbi Advisory FZ_LLC Licence No:47032380 / 17008692". Promotes "free signals" join links. Posts include "لا شيء مضمون مع الذهب". |
| 2 | [@hennawifx](https://t.me/s/hennawifx) HennawiFX تحليل الذهب والعملات | 20.7K | 2026-12-06 | Daily gold, FX, oil and silver analysis; YouTube and TikTok links | – | Analysis rather than structured signals. No guarantee wording seen. |
| 3 | [@Twsiaat](https://t.me/s/Twsiaat) 🥇عراب الماركت🏦 | 17.3K | 2026-12-04 | **Structured signals** (e.g. "GBPNZD SELL … TP1…TP5 … SL", "Maximum Risk: 2%") plus analysis | – | Strong product fit, since its signal format is what Tragram parses. Bio links the group to "#ثروة #Tharwa". |
| 4 | [@Dollar701](https://t.me/s/Dollar701) Dollar Trading | 15K | 2026-12-05 | Forex, gold and **binary options** (Quotex) signals; VIP; weekly win tallies | @Dol701 | **Flag:** binary-options content. Meta prohibits binary options ads, and the channel's audience mixes in non-MT4/MT5 users. |
| 5 | [@maryo4x](https://t.me/s/maryo4x) ماريو | 12.5K | 2026-12-06 | XAUUSD levels and analysis in Egyptian dialect | @maryomohamed | Egypt audience. Shares "توصيات" join-link lists. A third-party search snippet showed "صفقات مضمونه 100٪" on an older post; it was **not seen** on the page read. Check before using. |
| 6 | [@XIM4X](https://t.me/s/XIM4X) الفوركس للتنمية المالية | 11.9K | 2026-12-06 | Education, strategies, news, some BUY/TP posts | discussion group t.me/forex_najaf | Education-heavy. The discussion-group name suggests Iraq (Najaf), so Egypt/Gulf fit is unclear. |
| 7 | [@forexaraby](https://t.me/s/forexaraby) الفوركس العربي | 10.6K | 2026-12-05 | Technical-analysis education in Egyptian dialect | @FxAraby | Bio: "UniPips الممثل الإقليمي لشركة ACY" (a broker introducer). Educational tone. |
| 8 | [@lokafree](https://t.me/s/lokafree) جروب لوقا عادل العام | 10.7K | 2026-07-15 | Gold analysis, US data, live streams (Egyptian dialect) | – | **Inactive since July.** The owner says they don't run ads for anything ("ولا بعمل اعلانات لاي حاجه"). |
| 9 | [@analyzer_omar1](https://t.me/s/analyzer_omar1) كورسات تداول مجاني | 10.5K | 2026-10-25 | Courses; sells an indicator with weekly "profit" stats | – | **Flag:** profit statistics marketing. Last post more than 1 month old. |
| 10 | [@tawsyatFadiAbdoOnBitcoin](https://t.me/s/tawsyatFadiAbdoOnBitcoin) توصيات مجانية عالبيتكوين و الفوركس | 8.47K | 2026-11-30 | Crypto and forex recommendations | – | **Flag:** crypto-heavy, and a pinned FxPro referral link. |
| 11 | [@helmiforex](https://t.me/s/helmiforex) HelmiFX | 4.09K | 2026-11-30 | Gold and oil analysis; "توصيات مدفوعة عبر الواتس آب"; EA/indicator programming; courses | support link (rebrand.ly) | The audience already knows about automation (EAs). Paid signals are sold off-platform. |
| 12 | [@AhmedAlsheikhFX](https://t.me/s/AhmedAlsheikhFX) أسواق المال العالمية | 3.07K | 2026-12-04 | Daily and weekly economic reports, lessons, analysis | – | Posts disclaim that levels are "ليست نتائج مضمونة". Also posts broker "بونص إيداع 100%" promos. |
| 13 | [@signalsmoza](https://t.me/signalsmoza) Signals by moza 🇦🇪 | 4,985 (t.me profile page) | NOT VERIFIED (no public preview) | Gold and FX analysis, "توصيات وإدارة المخاطر"; "لأغراض تعليمية وإعلامية فقط" | @m_supportt | UAE flag in name. Activity can't be checked without a preview. |
| 14 | [@eldoctorfx](https://t.me/eldoctorfx) قناة الدكتور للفوركس | 48,113 (t.me profile page) | NOT VERIFIED (no public preview) | Signals and gold analysis | – | **Flag:** bio says "أفضل قناه" and "توصيات أمنه ✅" (superlative and safety claims). |
| 15 | [@ForexBreakingNews](https://t.me/s/ForexBreakingNews) اخبار الفوركس العاجلة | 369K | 2026-12-06 | Forex and macro **news** (not signals); links a private channel | T.me/ForexBreakingNews?direct | Largest reach. News context; signal content lower. |

**Checked and excluded:**

| Channel | Reason |
|---|---|
| @arabicbrokernews | 130 subscribers |
| @fxarabia | 485 subscribers; broker promos |
| @Egy_Gold24 | 643 subscribers; Egyptian gold price feed |
| @forexcoinapp | 83 subscribers |
| @elmasryforexlibrary | 67 subscribers; last post Feb 2026 |
| @rifx_group | Broker's own channel; Iraq |
| @inzoarabic | Broker's own channel |
| @gold_forex_signals_vip | English; claims "Best gold signal provider" |
| @RDDvjkkk | Last post 2022; bio claims "نسبة نجاح تخطت ٩٠٪" |
| @mex_forexx | Last post 2022 |
| @tawseyate360 | Last post Sep 2025 |
| @JohnJMurphy_1 | Last post Mar 2026 |
| @maryofx | Last post May 2026 |
| @Forexiiii | No public preview |
