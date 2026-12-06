# 01 — Product review: verified claims, claims to avoid, assets

Internal brief (English). Public copy is in Arabic in 03 and 04.

## How this was verified

| Source | Status |
|---|---|
| Website source code, `tragram-web` repo (`src/content/public/en.ts` and `ar.ts`, components, analytics schema) | Read in full. This is the site's copy as committed; the live site may differ (see the live check below). |
| App UI: the app's screens rebuilt from its source in `app-store-screenshots/src` (screens.js, settings.js), including the app's own Arabic strings | Read |
| Live site tragram.app, App Store (EG/SA/US) and Google Play listings | **Read on 2026-12-06** by the research session; details are in `02` §5 |
| Ad accounts (Meta Business, Telegram Ads), Adjust, App Store Connect, Play Console | **Not shared.** Nothing was inspected and no drafts were created inside them. |

## Verified product claims (safe to use in public copy)

Each row quotes the site's own FAQ in `tragram-web/src/content/public/en.ts`.

| # | Claim | Site wording (source) |
|---|---|---|
| C1 | Tragram reads signals from the Telegram channels the user chooses and routes eligible orders to the user's MT4 or MT5 account, according to the user's rules | "It reads eligible Telegram signals, applies your configured rules and routes eligible orders to the selected MT4 or MT5 account." |
| C2 | Works with both MT4 and MT5 | "Does Tragram support MT5? Yes." Plus MT4 throughout |
| C3 | The user chooses which channels can execute; connecting Telegram does not copy every channel | "Configure the channels you want to follow…", "You choose which channels are connected and which channels are allowed to execute." |
| C4 | Different rules per channel | "Channel-specific settings let you control how each Telegram source is handled." |
| C5 | Position sizing: fixed amount, percentage, or fixed lot | "Settings support fixed amount, percentage and fixed lot sizing…" (app: حجم عقد ثابت / سعر ثابت / نسبة من رأس المال) |
| C6 | Symbol filters per channel | "Symbol filters help decide which signals a channel is allowed to copy." |
| C7 | Daily and active-trade limits | "Configure daily and active-trade limits where available." (app: الحد الأقصى للصفقات يوميًا / للصفقات النشطة) |
| C8 | Policy for signals without a stop loss | "The configured missing-stop policy…" (app: السماح بالصفقات بدون وقف خسارة/جني أرباح, with a default SL distance) |
| C9 | Take-profit handling, break-even, trailing stop | App settings: مستويات هدف الربح, التعادل, وقف الخسارة المتحرك |
| C10 | "If price moves away": optional limit order at the original entry | App setting: عند ابتعاد السعر ← وضع أمر معلق عند سعر الدخول الأصلي |
| C11 | Pause a channel or stop new execution quickly | "Pause controls let you stop new execution…" Note that pausing **does not close open trades**. |
| C12 | Skipped or unclear signals stay visible for review (execution history) | "keep skipped or unclear signals visible for review" |
| C13 | No VPS to manage | "you do not manage a traditional local copier script or your own VPS" |
| C14 | iOS and Android apps | "Is Tragram available on iOS and Android? Yes." Store IDs: iOS `id6759307940`, Android `com.tragram.app` |
| C15 | ~~Currently free~~ **Conflict:** the site says "Free Basic, purchases unavailable", but the **App Store lists subscriptions** (EGP 1,499.99/mo Basic etc., `02` §5) | Do **not** use free or price claims |
| C16 | Tragram is not a signal provider or advisor | "It does not sell signals, recommend trades, or decide which channels you should follow." |
| C17 | Start on a demo account | "Use a broker demo account to check symbols, sizing, stops and history before considering live use." |

**Other live-listing facts:**
- App Store: Finance, 16+, iPhone only, iOS 16.4+, **English only**.
- Google Play: 10+ downloads.
- Store text mentions "review signals manually **or** … automatically execute".
- Publisher: Tragram F.Z.C, Ajman, UAE.
- Disclaimer on the stores: "Tragram does not provide trading signals or financial advice." This matches C16.

## Claims to avoid (policy and accuracy)

| Avoid | Why / use instead |
|---|---|
| Any profit, return, win-rate or "make money" claim; balances shown as results | Tragram does not provide signals or guarantee results (C16). The demo balance in the app screens is UI, never a promise. Keep the risk line on every creative. |
| "Never miss a signal", "executes every signal", "instantly", "fastest", "0 delay" | Not every signal executes (rules, symbols, broker, parsing). The site itself warns against speed as a selling point. Use "ينفّذ إشارات القنوات التي تختارها حسب قواعدك". |
| "Protects you from losses", "safe", "risk-free", "limits your losses" | Limits are "entry controls, not a promise to cap losses" (site FAQ). Use "تتحكم في حجم الصفقة وعددها". |
| "Best copier", competitor comparisons | Site: "Tragram does not claim to be the best copier for everyone." |
| Naming real signal channels as partners or endorsers | Only with a signed sponsorship and the channel's consent. The ads use a fictional demo channel (Aurum Gold Signals). |
| "Free forever", trial lengths, prices | C15 is "currently". No trial or price is verified. |
| Broker names or "works with every broker" | Broker coverage not verified. Use "حساب MT4 أو MT5 لدى وسيطك". |
| The App Store feature line "Never Miss a Signal" in **ads** | Fine as a store screenshot headline, but in an ad next to "executes" it reads as a promise. The ads use a question instead: "الإشارة وصلت وأنت بعيد عن الشاشة؟" |

## Asset inventory

| Asset | Where | Use in this campaign |
|---|---|---|
| Logo, app icon (new ribbon logo) | `icons/`, `brand/`, `src/app-icon.png` | All creatives, Telegram channel avatar |
| Arabic App Store screenshots (8) | `out/alt-ar/` | Store listing; source of the creative style |
| Android Arabic screenshots (8) | `./render.sh alt-ar-android` (render on the Mac) | Google Play listing |
| App screens, Arabic, demo data (rebuilt from the app's source) | `src/screens.js`, `src/settings.js` | Used inside the new ad creatives |
| Splash animation, Lottie (2 options) | `splash/` | End card for videos (`SplashAnimation.json` last frame = logo + wordmark) |
| Facebook page cover, profile, first post | `out/facebook/` | Page setup before ads run |
| **New: 7 ad creatives** | `Tragram Campaign/creatives/` | Facebook Feed / Stories / Reels statics, Telegram post image |

## Missing assets

| Missing | Needed for | Status / placeholder |
|---|---|---|
| Real screen recordings from the app on a device (Telegram connect, channel settings, an execution notification on a **demo** MT account, MT5 app showing the position) | All three videos | Shot lists in `03-facebook.md`. Not produced: needs a phone with the app and a demo broker account. |
| Arabic UI on iOS (listing says English only) | The Arabic screens in all creatives | **Blocking**: confirm |
| Confirmation that Egypt and the Gulf countries can sign up | Targeting | Country rules come from the backend API at runtime (`country_restricted` event exists); not visible in code |
| Meta Pixel or Meta app registration, Adjust (or other MMP) status | Objective and optimization choice | None found in the website code; mobile app code not available |
| Official Tragram Telegram channel or bot username | Telegram Ads destination | Placeholder `@TragramApp` / `@TragramAppBot`, **not verified to exist** |
| App Store Connect provider token (`pt`) for campaign links | iOS install attribution by campaign | Placeholder `{PT}` |
| Per-partner referral codes | Telegram sponsorship attribution | Confirm the referral system can issue a code per partner |
| Arabic voice-over talent or approved TTS voice | Videos | Script ready; see `03-facebook.md` |
