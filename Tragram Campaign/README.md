# Tragram Campaign: Facebook + Telegram launch package (Arabic, Egypt + Gulf)

Status: **drafts only.**
- Nothing has been published, paid, submitted for review, or sent to any channel owner.
- Every item below waits for your explicit approval.

| File | Contents |
|---|---|
| `01-product-review.md` | Verified product claims (C1–C17), claims to avoid, asset inventory, missing assets |
| `02-policy-and-specs.md` | Meta and Telegram policies and specs verified on 2026-12-06 (with sources), store listings, the raw channel research, and what each finding changes |
| `03-facebook.md` | Ads Manager structure, objective, audience, placements; 3 concepts × (2 primary texts, headlines, CTA, on-image text, static brief, 15–20 s video script) |
| `04-telegram.md` | 5 Telegram Ads texts (≤160 chars), destination channel/bot copy, 10-channel shortlist, 3 sponsorship formats, 2 outreach drafts, per-channel codes |
| `05-destination-and-measurement.md` | Arabic first-screen copy and FAQ, click-to-install journeys, link scheme, funnel/event map, KPI definitions |
| `06-test-plan-and-budget.md` | 7-day plan, EGP tiers, Telegram envelopes, pause/scale rules, CPI vs cost per activated user |
| `creatives/` | 7 rendered statics (Feed 4:5, Stories/Reels 9:16, Telegram 16:9). Sources: `src/ad-*.html`, `tools/ad_pages.py`, `./render.sh ads` |

**Creatives:**
- The phone screens are the app's own Arabic UI, rebuilt from its source with demo data.
- The Telegram signal bubble and the channel name "Aurum Gold Signals" are **concept mockups** (fictional channel).
- These are cloud renders with a fallback Arabic font. **Re-render on the Mac** (`python3 tools/ad_pages.py && ./render.sh ads`) for the final fonts.

## Launch table

FB daily budgets use the **recommended 3,000 EGP/day** tier (`06`), split evenly.

| # | Platform | Placement | Creative | Audience | Destination | Tracking code | Daily budget | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Facebook | Feed + Stories + Reels | A1-away (feed + story statics) | iOS · EG+GCC · 21–55 · Arabic | App Store campaign link | `fb_{plc}_a1_v1` | 500 EGP | Draft, blocked by Q1–Q3 and {PT} |
| 2 | Facebook | Feed + Stories + Reels | A2-manual | iOS · same | App Store | `fb_{plc}_a2_v1` | 500 EGP | Draft |
| 3 | Facebook | Feed + Stories + Reels | A3-risk | iOS · same | App Store | `fb_{plc}_a3_v1` | 500 EGP | Draft |
| 4 | Facebook | Feed + Stories + Reels | A1-away | Android · same | Google Play UTM | `fb_{plc}_a1_v1` | 500 EGP | Draft |
| 5 | Facebook | Feed + Stories + Reels | A2-manual | Android · same | Google Play | `fb_{plc}_a2_v1` | 500 EGP | Draft |
| 6 | Facebook | Feed + Stories + Reels | A3-risk | Android · same | Google Play | `fb_{plc}_a3_v1` | 500 EGP | Draft |
| 7 | Facebook | Reels | A1/A2/A3 videos | as above | as above | `fb_reels_a#_vid_v1` | from rows 1–6 | Not produced (needs device recordings + VO) |
| 8 | Telegram Ads | Sponsored message | T1–T5 | Channels in `04` shortlist (Arabic) | `t.me/{TragramChannel}` → pinned post | `tg_ads_v1…v5` | TON equivalent of ~USD 15–25/day, within a ~USD 100–200 deposit | Draft, blocked by Q4 and the deposit |
| 9 | Telegram sponsorship | Channel post | Format 1 short (image A1 tg) | @Twsiaat | Stores direct | `tg_sp_twsiaat_short` | quote pending | Outreach draft, not sent |
| 10 | Telegram sponsorship | Channel post | Format 2 demo | @MahmoudEdelbi | Stores direct | `tg_sp_edelbi_demo` | quote pending | Outreach draft, not sent |
| 11 | Telegram sponsorship | Channel post | Format 3 long | @hennawifx | Stores direct | `tg_sp_hennawi_long` | quote pending | Outreach draft, not sent |

## First test picks

- **Facebook: A3-risk (`creatives/A3-risk_feed_1080x1350.png`).** It shows only the app's own settings and no instrument or trade, so it has the lowest policy risk under Meta's CFD and investment rules. It also answers the main objection of a trader handing execution to an app ("what controls do I keep?").
- **Telegram: T1 placed in @Twsiaat-style structured-signal channels, plus sponsorship Format 2 (demo-led) in @Twsiaat.** Its readers already receive signals in exactly the SYMBOL/SL/TP format Tragram parses, so the "connect this channel to MT5" demo maps one-to-one onto what they do today.

## Inputs that block launch

1. **Q1, Meta financial authorization.** Meta "may require" a licence for investment-related financial ads, and the country list for Egypt and the Gulf is not public. Is Tragram F.Z.C able to complete Meta's financial-services verification if asked? Plan: submit one ad to review before any spend.
2. **Q2, pricing truth.** The App Store shows subscriptions (Basic EGP 1,499.99/mo …) but the website says "Free Basic, purchases unavailable". Which is current? Is there a free tier or trial a new user gets?
3. **Q3, Arabic UI on iOS.** The App Store lists the app as **English only**, while every creative shows the Arabic UI. Does the shipping iOS build have Arabic? If not, the creatives need English screens or the listing needs updating.
4. **Q4, Telegram destination.** The official Tragram Telegram channel or bot username, required for Telegram Ads. It needs an avatar, a description and a post in the last 2 weeks.
5. **Ad account access.** Meta ad account and Page, and a Telegram Ads account (with TON funding), to build the drafts.
6. **`{PT}` provider token** from App Store Connect, for iOS campaign links.

Not blocking, but needed soon:
- device screen recordings on a demo MT account (videos);
- a voice-over choice;
- whether the Meta SDK or Adjust will be added (unlocks install and activation optimization);
- install-source instrumentation for exact cost per activated user (`05` §4);
- the product team aligning the store text ("review manually **or** automate") with the website FAQ (Q6).
